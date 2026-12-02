import assert from 'node:assert/strict';
import type { GeneratedExpression, GeneratedHandlerOperation } from '../ir/board.ts';
import { generatedWideBinary } from '../ir/execute.ts';
import { markWidePrecision } from './wide-precision.ts';

const id = (name: string): GeneratedExpression => ({ kind: 'identifier', name });
const cast = (valueType: string, operand: GeneratedExpression): GeneratedExpression => ({ kind: 'cast', valueType, operand });
const binary = (operator: string, left: GeneratedExpression, right: GeneratedExpression): GeneratedExpression =>
  ({ kind: 'binary', operator, left, right });
const mark = (expression: GeneratedExpression, parameters = 'int a, int b, int c') => {
  const operations = [{ op: 'return', value: expression }] as unknown as GeneratedHandlerOperation[];
  markWidePrecision([{ parameters, program: { operations } }], { members: new Set(), calls: new Set() });
  return expression as Extract<GeneratedExpression, { kind: 'binary' }>;
};

// avgdvg.cpp's clip: `s64(cx0 - x0) * s64(y1 - y0) / (x1 - x0)`. Both casts
// are int64_t, so the product and the quotient are int64_t arithmetic.
const clip = mark(binary('/', binary('*', cast('s64', id('a')), cast('s64', id('b'))), id('c')));
assert.equal(clip.precision, 64);
assert.equal(clip.signed, true, 'int64_t divided by an int is int64_t');
assert.equal((clip.left as typeof clip).signed, true, 'int64_t times int64_t is int64_t');

// One unsigned 64-bit operand makes the operation unsigned, as C converts the other.
const mixed = mark(binary('*', cast('uint64_t', id('a')), cast('s64', id('b'))));
assert.equal(mixed.precision, 64);
assert.equal(mixed.signed, undefined);
const unsigned = mark(binary('*', cast('u64', id('a')), id('b')));
assert.equal(unsigned.signed, undefined, 'mulu_32x32 stays unsigned');

// The arithmetic itself. A negative product divided by a negative difference:
// unsigned, the product is 2^64 less it and the quotient is garbage.
assert.equal(generatedWideBinary('/', generatedWideBinary('*', -3_000_000, 2_500_000, true), -7, true), 1_071_428_571_428);
assert.equal(generatedWideBinary('/', generatedWideBinary('*', -3_000_000, 2_500_000, true), 7, true), -1_071_428_571_428,
  'toward zero, as C divides');
assert.equal(generatedWideBinary('%', -7, 3, true), -1, 'the remainder takes the dividend\'s sign');
assert.equal(generatedWideBinary('>>', -8, 1, true), -4, 'an arithmetic shift');
assert.equal(generatedWideBinary('<', -1, 1, true), 1, 'compared as signed');
// Past the double's exact range the answer is still exact, and wraps at 64 bits.
assert.equal(generatedWideBinary('*', 4_611_686_018_427_387_904n, 2, true), -9_223_372_036_854_775_808n);
// Non-negative operands are the same either way.
assert.equal(generatedWideBinary('*', 1 << 20, 1 << 20, true), 2 ** 40);

console.log('wide-precision.spec: signed and unsigned 64-bit marking and arithmetic passed');
