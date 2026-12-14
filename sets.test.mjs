import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('./lib.js');

test('members are split on commas, semicolons and runs of spaces, with braces allowed', () => {
  assert.deepEqual(S.parseSet('{1, 2, 3}'), ['1', '2', '3']);
  assert.deepEqual(S.parseSet('a; b; c'), ['a', 'b', 'c']);
  assert.deepEqual(S.parseSet('x  y'), ['x', 'y']);
  assert.deepEqual(S.parseSet('  '), []);
  assert.deepEqual(S.parseSet('{1, 2, 2, 3}'), ['1', '2', '3'], 'duplicates are dropped');
  assert.deepEqual(S.parseSet('1, 2, 3'), S.parseSet('3, 2, 1, 1').slice().reverse(), 'order is kept as typed');
});

test('the four operations on the page defaults', () => {
  const a = S.parseSet('1, 2, 3, 4');
  const b = S.parseSet('3, 4, 5');
  assert.deepEqual(S.union(a, b), ['1', '2', '3', '4', '5']);
  assert.deepEqual(S.inter(a, b), ['3', '4']);
  assert.deepEqual(S.diff(a, b), ['1', '2']);
  assert.deepEqual(S.sym(a, b), ['1', '2', '5']);
  assert.deepEqual(S.complement(a, S.parseSet('1, 2, 3, 4, 5, 6')), ['5', '6']);
});

test('two circles: three regions, and the fourth with a universal set', () => {
  const a = S.parseSet('1, 2, 3, 4');
  const b = S.parseSet('3, 4, 5');
  const plain = S.venn2(a, b, []);
  assert.deepEqual(plain.aOnly, ['1', '2']);
  assert.deepEqual(plain.both, ['3', '4']);
  assert.deepEqual(plain.bOnly, ['5']);
  assert.equal(plain.hasUniversal, false);

  const withU = S.venn2(a, b, S.parseSet('1, 2, 3, 4, 5, 6'));
  assert.deepEqual(withU.neither, ['6']);
  assert.equal(withU.total, 6);
  assert.equal(withU.universalSize, 6, 'the four regions fill the universal set');
});

test('three circles: seven regions add up, and the eighth with a universal set', () => {
  const a = S.parseSet('1, 2, 3, 4');
  const b = S.parseSet('3, 4, 5');
  const c = S.parseSet('4, 5, 6');
  const u = S.parseSet('1, 2, 3, 4, 5, 6, 7, 8');
  const regions = S.venn3(a, b, c, u);
  assert.deepEqual(regions.abc, ['4']);
  assert.deepEqual(regions.ab, ['3']);
  assert.deepEqual(regions.ac, []);
  assert.deepEqual(regions.bc, ['5']);
  assert.deepEqual(regions.aOnly, ['1', '2']);
  assert.deepEqual(regions.bOnly, []);
  assert.deepEqual(regions.cOnly, ['6']);
  assert.deepEqual(regions.neither, ['7', '8']);
  assert.equal(regions.inside, 6);
  assert.equal(regions.total, 8);
  assert.equal(regions.universalSize, 8);
});

test('a universal set that does not cover the members shows up as a mismatch', () => {
  const a = S.parseSet('1, 2, 3');
  const b = S.parseSet('2, 3, 9');
  const regions = S.venn2(a, b, S.parseSet('1, 2, 3, 4'));
  assert.equal(regions.total, 5, 'five members in the four regions');
  assert.equal(regions.universalSize, 4, 'but only four in the universal set');
  assert.notEqual(regions.total, regions.universalSize);
});

test('relations: subset, equality, disjoint and the sizes', () => {
  const a = S.parseSet('1, 2');
  const b = S.parseSet('1, 2, 3');
  assert.equal(S.isSubset(a, b), true);
  assert.equal(S.isSubset(b, a), false);
  assert.equal(S.equal(a, b), false);
  assert.equal(S.equal(a, S.parseSet('2, 1')), true);
  assert.equal(S.disjoint(a, S.parseSet('3, 4')), true);
  assert.equal(S.disjoint(a, b), false);
  assert.equal(S.powerSetCount(3), 8);
  assert.equal(S.powerSetCount(0), 1);
});

test('an empty set is a set, not an error', () => {
  const empty = S.parseSet('');
  assert.deepEqual(S.union(empty, S.parseSet('1')), ['1']);
  assert.deepEqual(S.inter(empty, S.parseSet('1')), []);
  const regions = S.venn2(empty, S.parseSet('1'), []);
  assert.deepEqual(regions.aOnly, []);
  assert.deepEqual(regions.bOnly, ['1']);
});

test('every mode answers the shape the CLI prints', () => {
  assert.deepEqual(S.calculate('union', ['1,2', '2,3']).members, ['1', '2', '3']);
  assert.deepEqual(S.calculate('count2', ['1,2,3,4', '3,4,5', '1,2,3,4,5,6']).numbers,
    [2, 2, 1, 5, 1, 6, 6]);
  assert.deepEqual(S.calculate('rel', ['1,2', '1,2,3']).numbers, [1, 0, 0, 3, 2, 1]);
  assert.deepEqual(S.calculate('power', ['a,b,c']).numbers, [3, 8]);
  assert.throws(() => S.calculate('nope', ['1']), /UNKNOWN_MODE/);
  assert.throws(() => S.calculate('union', ['1']), /INVALID_INPUT/);
  assert.throws(() => S.apply(['1'], ['2'], 'nope'), /UNKNOWN_OPERATION/);
});
