// Single-precision arithmetic, where C++ computes in it.
//
// The IR's numbers are doubles, and a `float` is rounded only where the
// source stores one (a declared local, a cast). C++ rounds every operation
// whose operands are `float` and integer, with no `double` among them: the
// floppy drive's `m_rev_time = attotime::from_double(60/m_rpm)` divides an
// int by a float, and the 0.2f it hands from_double is 0.20000000298 s. In
// doubles our revolution was 3 ns short, and after 24 revolutions the 1541's
// index pulse came 72 ns before MAME's (#309). Such an operation is wrapped
// in a `(float)` cast, which both execution paths round (Math.fround). An
// operand whose type the compiler cannot name leaves the operation as it is.

import type { GeneratedExpression, GeneratedHandlerOperation } from '../ir/board.ts';
import { childExpressions, operationExpressions, walkOperations } from '../ir/walk.ts';
import { splitMameArgs } from './ast.ts';

type CType = 'float' | 'double' | 'int';

const ARITHMETIC = new Set(['+', '-', '*', '/']);
const INTEGER_TYPE = /^(?:unsigned|signed|int|short|long|char|bool|size_t|offs_t|u?int(?:8|16|32|64)_t|[us](?:8|16|32|64)|unsigned (?:int|short|char|long))$/;

interface PrecisionDevice {
  members: readonly { name: string; valueType?: string }[];
  methods: readonly { parameters: string; program: { operations: GeneratedHandlerOperation[] } }[];
  structs?: Readonly<Record<string, readonly { name: string; valueType?: string }[]>>;
}

function scalarType(valueType: string | undefined): CType | undefined {
  if (!valueType || /[*&[]/.test(valueType.replace(/\s*&\s*$/, ''))) return undefined;
  const normalized = valueType.replace(/\b(?:const|volatile|constexpr|static)\b|&/g, '').replace(/\s+/g, ' ').trim();
  if (normalized === 'float') return 'float';
  if (normalized === 'double') return 'double';
  return INTEGER_TYPE.test(normalized) ? 'int' : undefined;
}

/**
 * Wrap each operation C++ computes in single precision in a `(float)` cast.
 * Answers how many it wrapped.
 */
export function markSinglePrecision(device: PrecisionDevice): number {
  const memberTypes = new Map(device.members.map(member => [member.name, member.valueType]));
  const structs = device.structs ?? {};
  let marked = 0;
  for (const method of device.methods) {
    const names = new Map(memberTypes);
    for (const parameter of splitMameArgs(method.parameters ?? '')) {
      const declared = /^(.*?)([A-Za-z_]\w*)\s*(?:=.*)?$/.exec(parameter.trim());
      if (declared) names.set(declared[2]!, declared[1]!.trim());
    }
    walkOperations(method.program.operations, operation => {
      if (operation.op === 'declare' && operation.valueType) names.set(operation.name, operation.valueType);
    });
    const declaredType = (expression: GeneratedExpression): string | undefined => {
      if (expression.kind === 'identifier') return names.get(expression.name);
      if (expression.kind === 'member') {
        const owner = declaredType(expression.object)?.replace(/\b(?:const|volatile)\b|[&*]/g, '').trim();
        return owner ? structs[owner]?.find(field => field.name === expression.property)?.valueType : undefined;
      }
      return undefined;
    };
    const typeOf = (expression: GeneratedExpression): CType | undefined => {
      switch (expression.kind) {
        case 'number':
          return expression.single ? 'float' : expression.floating ? 'double' : expression.wide ? undefined : 'int';
        case 'identifier':
        case 'member':
          return scalarType(declaredType(expression));
        case 'cast':
          return expression.pointer ? undefined : scalarType(expression.valueType);
        case 'unary':
          return expression.operator === '-' || expression.operator === '+' ? typeOf(expression.operand) : undefined;
        case 'binary': {
          if (!ARITHMETIC.has(expression.operator) || expression.attotime || expression.precision) return undefined;
          const left = typeOf(expression.left);
          const right = typeOf(expression.right);
          if (!left || !right) return undefined;
          if (left === 'double' || right === 'double') return 'double';
          return left === 'float' || right === 'float' ? 'float' : 'int';
        }
        default:
          return undefined;
      }
    };
    // Innermost first: a wrapped operand is a cast to float, typed float.
    const visit = (expression: GeneratedExpression): void => {
      for (const child of childExpressions(expression)) visit(child);
      if (expression.kind !== 'binary' || typeOf(expression) !== 'float') return;
      const operation = { ...expression };
      for (const key of Object.keys(expression)) delete (expression as Record<string, unknown>)[key];
      Object.assign(expression, { kind: 'cast', valueType: 'float', operand: operation });
      marked++;
    };
    walkOperations(method.program.operations, operation => {
      for (const expression of operationExpressions(operation)) visit(expression);
    });
    // A store into a float rounds: `pVoice->filtLow += pVoice->filtRef * Dy`
    // is `filtLow = (float)(filtLow + (float)(filtRef * Dy))`. A declared
    // float local already rounds on its store (valueWrapper); a member or a
    // struct's field did not, and kept a double between the float operations
    // around it.
    walkOperations(method.program.operations, operation => {
      if (operation.op !== 'assign' || operation.target.kind === 'identifier' && !memberTypes.has(operation.target.name)) return;
      if (typeOf(operation.target) !== 'float' || !pure(operation.target)) return;
      const operator = operation.operator === '=' ? undefined : operation.operator.slice(0, -1);
      if (operator !== undefined && !ARITHMETIC.has(operator)) return;
      const value: GeneratedExpression = operator === undefined ? operation.value
        : { kind: 'binary', operator, left: structuredClone(operation.target), right: operation.value };
      if (value.kind === 'cast' && value.valueType === 'float') return;
      Object.assign(operation, { operator: '=', value: { kind: 'cast', valueType: 'float', operand: value } });
      marked++;
    });
  }
  return marked;
}

/** An lvalue that reads the same twice: names, fields and constant subscripts, no calls. */
function pure(expression: GeneratedExpression): boolean {
  switch (expression.kind) {
    case 'identifier':
    case 'number':
      return true;
    case 'member':
      return pure(expression.object);
    case 'unary':
      return expression.operator === '*' && pure(expression.operand);
    case 'index':
      return pure(expression.object) && pure(expression.index);
    default:
      return false;
  }
}
