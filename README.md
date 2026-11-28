# Hisab

An Arabic-first answer box for small calculation problems. Rules only, no AI model, runs in the browser. Design phase: see [DESIGN.md](DESIGN.md). No code yet.

License: MIT.

## Solvers so far

Knapsack, assignment, shortest path, exact-cent bill split, a small roster solver, and an exact-fraction simplex for linear programs (maximise c.x with A x <= b, x >= 0, b >= 0). Each one is tested against a brute-force or reference answer on random inputs. Run `npm test`. No router or shell yet.
