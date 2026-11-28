import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simplex, Frac } from '../src/simplex.js';

// Reference: enumerate every vertex (n active constraints among A x <= b and x >= 0), solve exactly.
function solveSquare(M, r) {
  const n = M.length; const T = M.map((row, i) => [...row.map(v => new Frac(v)), new Frac(r[i])]);
  for (let c = 0; c < n; c++) {
    let p = -1; for (let i = c; i < n; i++) if (!T[i][c].isZero()) { p = i; break; }
    if (p < 0) return null;
    [T[c], T[p]] = [T[p], T[c]];
    const d = T[c][c]; T[c] = T[c].map(v => v.div(d));
    for (let i = 0; i < n; i++) if (i !== c && !T[i][c].isZero()) { const f = T[i][c]; T[i] = T[i].map((v, j) => v.sub(f.mul(T[c][j]))); }
  }
  return T.map(row => row[n]);
}
function brute(c, A, b) {
  const n = c.length, rows = [], rhs = [];
  A.forEach((r, i) => { rows.push(r); rhs.push(b[i]); });
  for (let j = 0; j < n; j++) { rows.push(Array.from({ length: n }, (_, k) => (k === j ? 1 : 0))); rhs.push(0); }
  let best = null;
  const pick = (start, chosen) => {
    if (chosen.length === n) {
      const x = solveSquare(chosen.map(i => rows[i]), chosen.map(i => rhs[i]));
      if (!x) return;
      for (let i = 0; i < A.length; i++) if (A[i].reduce((s, v, k) => s.add(x[k].mul(new Frac(v))), new Frac(0)).cmp(new Frac(b[i])) > 0) return;
      if (x.some(v => v.cmp(new Frac(0)) < 0)) return;
      const val = x.reduce((s, v, k) => s.add(v.mul(new Frac(c[k]))), new Frac(0));
      if (!best || val.cmp(best) > 0) best = val;
      return;
    }
    for (let i = start; i < rows.length; i++) pick(i + 1, [...chosen, i]);
  };
  pick(0, []);
  return best;
}

test('textbook problem', () => {
  // max 3x + 5y, x <= 4, 2y <= 12, 3x + 2y <= 18  -> 36 at (2,6)
  const r = simplex([3, 5], [[1, 0], [0, 2], [3, 2]], [4, 12, 18]);
  assert.equal(r.status, 'optimal');
  assert.equal(String(r.value), '36');
  assert.deepEqual(r.x.map(String), ['2', '6']);
});

test('fractional optimum stays exact', () => {
  // max x + y, 3x + y <= 7, x + 3y <= 7 -> x = y = 7/4, value 7/2
  const r = simplex([1, 1], [[3, 1], [1, 3]], [7, 7]);
  assert.equal(String(r.value), '7/2');
  assert.deepEqual(r.x.map(String), ['7/4', '7/4']);
});

test('detects unbounded', () => {
  assert.equal(simplex([1, 1], [[1, -1]], [2]).status, 'unbounded');
});

test('matches vertex enumeration on 300 random bounded problems', () => {
  let seed = 12345; const rnd = k => (seed = (seed * 1103515245 + 12345) % 2147483648) % k;
  for (let t = 0; t < 300; t++) {
    const n = 2 + rnd(2), m = 2 + rnd(3);
    const c = Array.from({ length: n }, () => rnd(11) - 3);
    const A = Array.from({ length: m }, () => Array.from({ length: n }, () => rnd(9) - 2));
    const b = Array.from({ length: m }, () => rnd(20));
    for (let j = 0; j < n; j++) { A.push(Array.from({ length: n }, (_, k) => (k === j ? 1 : 0))); b.push(10 + rnd(10)); }
    const r = simplex(c, A, b), want = brute(c, A, b);
    assert.equal(r.status, 'optimal');
    assert.equal(r.value.cmp(want), 0, `case ${t}: ${r.value} vs ${want}`);
  }
});
