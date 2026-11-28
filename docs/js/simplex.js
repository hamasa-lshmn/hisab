// Exact simplex with BigInt fractions. Maximise c.x subject to A x <= b, x >= 0, with b >= 0.
// Bland's rule, so it always terminates. Inputs are integers. No floating point anywhere.

const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
export class Frac {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('zero denominator');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { return new Frac(this.n * o.d, this.d * o.n); }
  cmp(o) { const l = this.n * o.d, r = o.n * this.d; return l < r ? -1 : l > r ? 1 : 0; }
  isZero() { return this.n === 0n; }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}

export function simplex(c, A, b) {
  const m = A.length, n = c.length;
  if (b.some(x => BigInt(x) < 0n)) throw new Error('b must be >= 0 (origin must be feasible)');
  const F = v => new Frac(v);
  // Tableau rows: [A | I | b]; last row is the objective (negated costs).
  const T = A.map((row, i) => [...row.map(F), ...Array.from({ length: m }, (_, j) => F(i === j ? 1 : 0)), F(b[i])]);
  T.push([...c.map(v => F(-BigInt(v))), ...Array(m).fill(F(0)), F(0)]);
  const basis = Array.from({ length: m }, (_, i) => n + i);
  for (;;) {
    let col = -1;
    for (let j = 0; j < n + m; j++) if (T[m][j].cmp(F(0)) < 0) { col = j; break; }
    if (col < 0) break;
    let row = -1, best = null;
    for (let i = 0; i < m; i++) {
      if (T[i][col].cmp(F(0)) <= 0) continue;
      const ratio = T[i][n + m].div(T[i][col]);
      const c2 = best ? ratio.cmp(best) : -1;
      if (c2 < 0 || (c2 === 0 && basis[i] < basis[row])) { best = ratio; row = i; }
    }
    if (row < 0) return { status: 'unbounded' };
    const p = T[row][col];
    T[row] = T[row].map(v => v.div(p));
    for (let i = 0; i <= m; i++) {
      if (i === row || T[i][col].isZero()) continue;
      const f = T[i][col];
      T[i] = T[i].map((v, j) => v.sub(f.mul(T[row][j])));
    }
    basis[row] = col;
  }
  const x = Array.from({ length: n }, () => F(0));
  basis.forEach((bv, i) => { if (bv < n) x[bv] = T[i][n + m]; });
  return { status: 'optimal', value: T[m][n + m], x };
}
