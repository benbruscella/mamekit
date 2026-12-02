import assert from 'node:assert/strict';
import type { GeneratedExpression, GeneratedHandlerOperation } from '../ir/board.ts';
import { compileMameHandler } from './handler-ir.ts';
import { markSinglePrecision } from './float-precision.ts';

function device(source: string, parameters = '') {
  return {
    members: [
      { name: 'm_rpm', valueType: 'float' },
      { name: 'm_speed', valueType: 'double' },
      { name: 'm_count', valueType: 'int' },
      { name: 'm_voice', valueType: 'voice *' },
    ],
    structs: { voice: [{ name: 'low', valueType: 'float' }, { name: 'ref', valueType: 'float' }] },
    methods: [{ parameters, program: compileMameHandler(source) }],
  };
}

const assigned = (operations: GeneratedHandlerOperation[], index = 0): GeneratedExpression =>
  (operations[index] as Extract<GeneratedHandlerOperation, { op: 'assign' }>).value;

// floppy.cpp's set_rpm: an int over a float is a float.
{
  const subject = device('m_speed = attotime::from_double(60/m_rpm);');
  assert.equal(markSinglePrecision(subject), 1);
  const call = assigned(subject.methods[0]!.program.operations);
  assert.equal(call.kind, 'call');
  const argument = call.kind === 'call' ? call.args[0]! : undefined;
  assert.equal(argument?.kind, 'cast');
  assert.equal(argument?.kind === 'cast' ? argument.valueType : '', 'float');
}

// A double anywhere makes it a double: `m_rpm/60.0*2e8` is left alone.
{
  const subject = device('m_speed = m_rpm/60.0*2e8;');
  assert.equal(markSinglePrecision(subject), 0);
}

// A float literal is a float: `m_rpm * 0.5f` rounds, and its store is then
// a float already.
{
  const subject = device('m_rpm = m_rpm * 0.5f;');
  assert.equal(markSinglePrecision(subject), 1);
}

// Integers stay integers.
{
  const subject = device('m_count = m_count * 3 + 1;');
  assert.equal(markSinglePrecision(subject), 0);
}

// A compound store into a float field rounds the whole: `low = (float)(low + (float)(ref * r))`.
{
  const subject = device('m_voice->low += m_voice->ref * r;', 'float r');
  assert.equal(markSinglePrecision(subject), 2);
  const operation = subject.methods[0]!.program.operations[0] as Extract<GeneratedHandlerOperation, { op: 'assign' }>;
  assert.equal(operation.operator, '=');
  assert.equal(operation.value.kind, 'cast');
}

// An operand of a type the compiler cannot name leaves the operation alone.
{
  const subject = device('m_speed = attotime::from_double(60/unknown);');
  assert.equal(markSinglePrecision(subject), 0);
}

console.log('float-precision.spec: single-precision operations and stores, doubles and integers left alone');
