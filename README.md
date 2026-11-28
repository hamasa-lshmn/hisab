# Hisab

An Arabic-first answer box for small calculation problems. Rules only, no AI model, runs in the browser. Design phase: see [DESIGN.md](DESIGN.md). No code yet.

License: MIT.

## Solvers so far

Knapsack, assignment, shortest path, exact-cent bill split, a small roster solver, and an exact-fraction simplex for linear programs (maximise c.x with A x <= b, x >= 0, b >= 0). Each one is tested against a brute-force or reference answer on random inputs. Run `npm test`. The router (`src/router.js`) normalises Arabic and English text, scores each solver by plain rules, and either answers, asks between close candidates, or refuses. It only extracts inputs for percent and equal bill split so far, the other solvers are routed by keyword and still need their form. The router tests were written by the author alongside the rules, so they show the rules work as intended, not how well they handle real user questions. No shell or forms yet.
