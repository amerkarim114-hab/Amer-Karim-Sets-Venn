/**
 * Sets and Venn regions: members are plain strings, compared exactly.
 * No page code and no expression evaluation here; a set is split on commas, semicolons
 * or runs of spaces, with braces allowed, and duplicates dropped in the order given.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SetsLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseSet(text) {
    const cleaned = String(text === undefined || text === null ? '' : text)
      .replace(/[{}]/g, ' ')
      .trim();
    if (cleaned === '') return [];
    const parts = cleaned.split(/[,;]+|\s{2,}/);
    const out = [];
    for (const part of parts) {
      const member = String(part).trim();
      if (member === '') continue;
      if (out.indexOf(member) === -1) out.push(member);
    }
    return out;
  }

  const has = (set, member) => set.indexOf(member) !== -1;

  function union(a, b) {
    const out = a.slice();
    for (const member of b) if (!has(out, member)) out.push(member);
    return out;
  }

  function inter(a, b) {
    return a.filter(member => has(b, member));
  }

  function diff(a, b) {
    return a.filter(member => !has(b, member));
  }

  function sym(a, b) {
    return union(diff(a, b), diff(b, a));
  }

  function complement(a, universal) {
    return diff(universal, a);
  }

  const isSubset = (a, b) => a.every(member => has(b, member));
  const equal = (a, b) => isSubset(a, b) && isSubset(b, a);
  const disjoint = (a, b) => inter(a, b).length === 0;
  const powerSetCount = n => Math.pow(2, n);

  /** The three regions of two circles, and the fourth when a universal set is given. */
  function venn2(a, b, universal) {
    const both = inter(a, b);
    const aOnly = diff(a, b);
    const bOnly = diff(b, a);
    const out = { aOnly, both, bOnly, hasUniversal: Array.isArray(universal) && universal.length > 0 };
    if (out.hasUniversal) {
      out.neither = diff(universal, union(a, b));
      out.total = aOnly.length + both.length + bOnly.length + out.neither.length;
      out.universalSize = universal.length;
    }
    return out;
  }

  /** The seven regions of three circles, and the eighth when a universal set is given. */
  function venn3(a, b, c, universal) {
    const abc = inter(inter(a, b), c);
    const ab = diff(inter(a, b), c);
    const ac = diff(inter(a, c), b);
    const bc = diff(inter(b, c), a);
    const aOnly = diff(diff(a, b), c);
    const bOnly = diff(diff(b, a), c);
    const cOnly = diff(diff(c, a), b);
    const out = {
      abc, ab, ac, bc, aOnly, bOnly, cOnly,
      hasUniversal: Array.isArray(universal) && universal.length > 0
    };
    out.inside = abc.length + ab.length + ac.length + bc.length + aOnly.length + bOnly.length + cOnly.length;
    if (out.hasUniversal) {
      out.neither = diff(universal, union(union(a, b), c));
      out.total = out.inside + out.neither.length;
      out.universalSize = universal.length;
    }
    return out;
  }

  const setText = a => `{${a.join(', ')}}`;

  function apply(a, b, operation) {
    if (operation === 'union') return union(a, b);
    if (operation === 'inter') return inter(a, b);
    if (operation === 'diff') return diff(a, b);
    if (operation === 'sym') return sym(a, b);
    throw new RangeError('UNKNOWN_OPERATION');
  }

  /** One entry point for every language: mode plus set arguments in, members or numbers out. */
  function calculate(mode, args) {
    if (!Array.isArray(args)) throw new RangeError('INVALID_INPUT');
    const sets = args.map(parseSet);
    if (mode === 'union' || mode === 'inter' || mode === 'diff' || mode === 'sym') {
      if (sets.length !== 2) throw new RangeError('INVALID_INPUT');
      return { members: apply(sets[0], sets[1], mode) };
    }
    if (mode === 'count2') {
      if (sets.length < 2 || sets.length > 3) throw new RangeError('INVALID_INPUT');
      const regions = venn2(sets[0], sets[1], sets[2] || []);
      const values = [regions.aOnly.length, regions.both.length, regions.bOnly.length,
        union(sets[0], sets[1]).length];
      if (regions.hasUniversal) values.push(regions.neither.length, regions.total, regions.universalSize);
      return { numbers: values };
    }
    if (mode === 'count3') {
      if (sets.length < 3 || sets.length > 4) throw new RangeError('INVALID_INPUT');
      const regions = venn3(sets[0], sets[1], sets[2], sets[3] || []);
      const values = [regions.aOnly.length, regions.bOnly.length, regions.cOnly.length,
        regions.ab.length, regions.ac.length, regions.bc.length, regions.abc.length];
      if (regions.hasUniversal) values.push(regions.neither.length, regions.total, regions.universalSize);
      return { numbers: values };
    }
    if (mode === 'rel') {
      if (sets.length !== 2) throw new RangeError('INVALID_INPUT');
      const [a, b] = sets;
      return {
        numbers: [
          isSubset(a, b) ? 1 : 0,
          equal(a, b) ? 1 : 0,
          disjoint(a, b) ? 1 : 0,
          union(a, b).length,
          inter(a, b).length,
          sym(a, b).length
        ]
      };
    }
    if (mode === 'power') {
      if (sets.length !== 1) throw new RangeError('INVALID_INPUT');
      return { numbers: [sets[0].length, powerSetCount(sets[0].length)] };
    }
    throw new RangeError('UNKNOWN_MODE');
  }

  return {
    parseSet, union, inter, diff, sym, complement, isSubset, equal, disjoint,
    powerSetCount, venn2, venn3, setText, apply, calculate
  };
});
