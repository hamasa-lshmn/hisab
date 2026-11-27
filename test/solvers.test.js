import test from "node:test";
import assert from "node:assert/strict";
import { knapsack, hungarian, dijkstra, splitBill, roster } from "../src/solvers.js";

let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };

test("knapsack matches brute force on 200 random cases", () => {
  for (let t = 0; t < 200; t++) {
    const items = Array.from({ length: 1 + rnd(8) }, (_, i) => ({ name: "i" + i, weight: 1 + rnd(9), value: rnd(20) }));
    const cap = rnd(25); let best = 0;
    for (let m = 0; m < 1 << items.length; m++) {
      let w = 0, v = 0; items.forEach((it, i) => { if (m >> i & 1) { w += it.weight; v += it.value; } });
      if (w <= cap && v > best) best = v;
    }
    const r = knapsack(items, cap);
    assert.equal(r.value, best);
    assert.equal(r.picked.reduce((s, n) => s + items.find((x) => x.name === n).value, 0), best);
  }
});

function perms(a) { return a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])); }
test("hungarian matches brute force on 200 random matrices", () => {
  for (let t = 0; t < 200; t++) {
    const n = 1 + rnd(6), c = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd(30)));
    const best = Math.min(...perms([...Array(n).keys()]).map((p) => p.reduce((s, j, i) => s + c[i][j], 0)));
    assert.equal(hungarian(c).total, best);
  }
});

test("dijkstra matches Floyd-Warshall on random graphs", () => {
  for (let t = 0; t < 100; t++) {
    const n = 2 + rnd(6), d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
    const g = {}; for (let i = 0; i < n; i++) g["n" + i] = [];
    for (let e = 0; e < n * 2; e++) { const a = rnd(n), b = rnd(n), w = 1 + rnd(9); if (a !== b) { g["n" + a].push(["n" + b, w]); d[a][b] = Math.min(d[a][b], w); } }
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    const r = dijkstra(g, "n0", "n" + (n - 1));
    if (d[0][n - 1] === Infinity) assert.equal(r.reachable, false); else assert.equal(r.distance, d[0][n - 1]);
  }
});

test("splitBill is exact to the cent and settles everyone", () => {
  const r = splitBill({ a: 10000, b: 0, c: 5001 });
  assert.equal(Object.values(r.owed).reduce((s, x) => s + x, 0), 15001);
  const net = { a: 10000 - r.owed.a, b: 0 - r.owed.b, c: 5001 - r.owed.c };
  for (const p of r.payments) { net[p.from] += p.cents; net[p.to] -= p.cents; }
  assert.deepEqual(Object.values(net), [0, 0, 0]);
});

test("roster finds a feasible plan or says it cannot", () => {
  const ok = roster({ a: [0, 1], b: [0], c: [1] }, [2, 1], 1);
  assert.equal(ok.feasible, true);
  assert.equal(roster({ a: [0] }, [2], 1).feasible, false);
});
