(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SetsLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function parseSet(text) {
    var s = String(text).replace(/[{}]/g, ' ').trim();
    if (s === '') return [];
    var parts = s.split(/[,;]+|\s{2,}/), out = [], i;
    for (i = 0; i < parts.length; i++) {
      var t = String(parts[i]).trim();
      if (t === '') continue;
      if (out.indexOf(t) === -1) out.push(t);
    }
    return out;
  }

  function has(a, v) { return a.indexOf(v) !== -1; }
  function union(a, b) { var out = a.slice(), i; for (i = 0; i < b.length; i++) if (!has(out, b[i])) out.push(b[i]); return out; }
  function inter(a, b) { var out = [], i; for (i = 0; i < a.length; i++) if (has(b, a[i])) out.push(a[i]); return out; }
  function diff(a, b) { var out = [], i; for (i = 0; i < a.length; i++) if (!has(b, a[i])) out.push(a[i]); return out; }
  function sym(a, b) { return union(diff(a, b), diff(b, a)); }
  function complement(a, u) { return diff(u, a); }
  function isSubset(a, b) { var i; for (i = 0; i < a.length; i++) if (!has(b, a[i])) return false; return true; }
  function equal(a, b) { return isSubset(a, b) && isSubset(b, a); }
  function disjoint(a, b) { return inter(a, b).length === 0; }
  function powerSetCount(n) { return Math.pow(2, n); }

  function venn2(A, B, U) {
    var both = inter(A, B), aOnly = diff(A, B), bOnly = diff(B, A);
    var out = { both: both, aOnly: aOnly, bOnly: bOnly, hasUniversal: !!U };
    if (U) {
      out.neither = diff(U, union(A, B));
      out.outside = out.neither;
      out.checks = {
        union: union(A, B).length,
        total: aOnly.length + both.length + bOnly.length + out.neither.length,
        universal: U.length
      };
    }
    return out;
  }

  function venn3(A, B, C, U) {
    var abc = inter(inter(A, B), C);
    var ab = diff(inter(A, B), C);
    var ac = diff(inter(A, C), B);
    var bc = diff(inter(B, C), A);
    var aOnly = diff(diff(A, B), C);
    var bOnly = diff(diff(B, A), C);
    var cOnly = diff(diff(C, A), B);
    var out = { abc: abc, ab: ab, ac: ac, bc: bc, aOnly: aOnly, bOnly: bOnly, cOnly: cOnly, hasUniversal: !!U };
    out.sum = abc.length + ab.length + ac.length + bc.length + aOnly.length + bOnly.length + cOnly.length;
    if (U) {
      out.neither = diff(U, union(union(A, B), C));
      out.total = out.sum + out.neither.length;
      out.universal = U.length;
    }
    return out;
  }

  function setText(a) { return '{' + a.join(', ') + '}'; }

  function apply(a, b, op) {
    if (op === 'union') return union(a, b);
    if (op === 'inter') return inter(a, b);
    if (op === 'diff') return diff(a, b);
    if (op === 'sym') return sym(a, b);
    return [];
  }

  return {
    parseSet: parseSet, union: union, inter: inter, diff: diff, sym: sym, complement: complement,
    isSubset: isSubset, equal: equal, disjoint: disjoint, powerSetCount: powerSetCount,
    venn2: venn2, venn3: venn3, setText: setText, apply: apply
  };
});
