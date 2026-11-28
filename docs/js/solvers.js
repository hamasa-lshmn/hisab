// Hisab solvers. Exact, deterministic, no dependencies. Integers only where noted.

// 0/1 knapsack. items: [{name, weight, value}], capacity: integer. Returns best set.
export function knapsack(items, capacity) {
  const n = items.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    const { weight, value } = items[i - 1];
    for (let c = 0; c <= capacity; c++) {
      dp[i][c] = dp[i - 1][c];
      if (weight <= c && dp[i - 1][c - weight] + value > dp[i][c]) dp[i][c] = dp[i - 1][c - weight] + value;
    }
  }
  const picked = [];
  let c = capacity;
  for (let i = n; i >= 1; i--) {
    if (dp[i][c] !== dp[i - 1][c]) { picked.push(items[i - 1].name); c -= items[i - 1].weight; }
  }
  return { value: dp[n][capacity], picked: picked.reverse() };
}

// Assignment (min cost). cost: square matrix. Hungarian algorithm, O(n^3).
export function hungarian(cost) {
  const n = cost.length;
  const u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0);
  const p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0;
    const minv = new Array(n + 1).fill(Infinity), used = new Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) {
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  const assignment = new Array(n);
  for (let j = 1; j <= n; j++) assignment[p[j] - 1] = j - 1;
  let total = 0; for (let i = 0; i < n; i++) total += cost[i][assignment[i]];
  return { total, assignment };
}

// Shortest path. graph: {node: [[neighbor, weight], ...]}, non-negative weights.
export function dijkstra(graph, from, to) {
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  const nodes = new Set(Object.keys(graph));
  for (const k of Object.keys(graph)) for (const [m] of graph[k]) nodes.add(m);
  while (true) {
    let best = null;
    for (const k of nodes) if (!done.has(k) && k in dist && (best === null || dist[k] < dist[best])) best = k;
    if (best === null) return { reachable: false };
    if (best === to) break;
    done.add(best);
    for (const [m, w] of graph[best] || []) {
      if (w < 0) throw new Error("negative weight");
      if (!(m in dist) || dist[best] + w < dist[m]) { dist[m] = dist[best] + w; prev[m] = best; }
    }
  }
  const path = [to]; while (path[0] !== from) path.unshift(prev[path[0]]);
  return { reachable: true, distance: dist[to], path };
}

// Split a bill with exact cents. paid: {person: cents paid}. Returns minimal-ish settle-up list.
export function splitBill(paid, shares = null) {
  const people = Object.keys(paid);
  const total = people.reduce((s, p) => s + paid[p], 0);
  const w = shares || Object.fromEntries(people.map((p) => [p, 1]));
  const wsum = people.reduce((s, p) => s + w[p], 0);
  const owed = {}; let given = 0;
  for (const p of people) { owed[p] = Math.floor((total * w[p]) / wsum); given += owed[p]; }
  for (let i = 0; given < total; i = (i + 1) % people.length, given++) owed[people[i]] += 1; // leftover cents, fixed order
  const bal = people.map((p) => ({ p, b: paid[p] - owed[p] }));
  const debtors = bal.filter((x) => x.b < 0).sort((a, b) => a.b - b.b || a.p.localeCompare(b.p));
  const creditors = bal.filter((x) => x.b > 0).sort((a, b) => b.b - a.b || a.p.localeCompare(b.p));
  const payments = []; let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amt = Math.min(-debtors[i].b, creditors[j].b);
    payments.push({ from: debtors[i].p, to: creditors[j].p, cents: amt });
    debtors[i].b += amt; creditors[j].b -= amt;
    if (debtors[i].b === 0) i++; if (creditors[j].b === 0) j++;
  }
  return { total, owed, payments };
}

// Small roster: assign people to shifts, each person works at most maxShifts, only if available.
// avail: {person: [shiftIndex,...]}, need: array of headcount per shift. Backtracking, exact.
export function roster(avail, need, maxShifts) {
  const people = Object.keys(avail), load = Object.fromEntries(people.map((p) => [p, 0]));
  const out = need.map(() => []);
  function fill(s, k, start) {
    if (s === need.length) return true;
    if (k === need[s]) return fill(s + 1, 0, 0);
    for (let i = start; i < people.length; i++) {
      const p = people[i];
      if (avail[p].includes(s) && load[p] < maxShifts) {
        load[p]++; out[s].push(p);
        if (fill(s, k + 1, i + 1)) return true;
        out[s].pop(); load[p]--;
      }
    }
    return false;
  }
  return fill(0, 0, 0) ? { feasible: true, shifts: out } : { feasible: false };
}
