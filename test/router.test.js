import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize, route, SOLVERS } from '../src/router.js';

test('normalize maps Arabic digits, alef and ya variants, tashkeel and separators', () => {
  assert.equal(normalize('١٢٣'), '123');
  assert.equal(normalize('أحمد إبراهيم آمن'), 'احمد ابراهيم امن');
  assert.equal(normalize('على'), 'علي');
  assert.equal(normalize('مَدْرَسَة'), 'مدرسه');
  assert.equal(normalize('1,250,000'), '1250000');
  assert.equal(normalize('٣٫٥'), '3.5');
});

test('percent is parsed and answered', () => {
  const r = route('20% of 350');
  assert.equal(r.status, 'ok');
  assert.equal(r.candidates[0].solver, 'percent');
  assert.equal(r.candidates[0].inputs.result, 70);
  const a = route('٢٠ في المية من ٣٥٠');
  assert.equal(a.candidates[0].inputs.result, 70);
});

test('bill split keeps the odd cents instead of rounding them away', () => {
  const r = route('split 100 between 3');
  assert.equal(r.candidates[0].solver, 'splitBill');
  assert.deepEqual([r.candidates[0].inputs.each_cents, r.candidates[0].inputs.leftover_cents], [3333, 1]);
  const a = route('قسم ٣٠٠ على ٤');
  assert.equal(a.candidates[0].inputs.each_cents, 7500);
});

test('keyword routing picks the right solver', () => {
  const cases = [
    ['knapsack with weight limit 15', 'knapsack'],
    ['اقصر طريق من القاهره الي اسوان', 'shortestPath'],
    ['shortest route in this graph', 'shortestPath'],
    ['build a shift roster for next week', 'roster'],
    ['حل مشكلة الخليط بالسيمبلكس', 'simplex'],
    ['assign workers to tasks with the lowest cost matrix', 'assignment'],
  ];
  for (const [q, want] of cases) {
    const r = route(q);
    assert.equal(r.status, 'ok', q);
    assert.equal(r.candidates[0].solver, want, q);
  }
});

test('refuses or asks instead of guessing', () => {
  assert.equal(route('').status, 'none');
  assert.equal(route('what is the meaning of life').status, 'none');
  assert.equal(route('مين هيكسب الماتش').status, 'none');
  const amb = route('schedule the route');
  assert.equal(amb.status, 'ask');
  assert.ok(amb.candidates.length >= 2);
});

test('every solver is reachable by at least one phrasing', () => {
  const probes = { percent: '5 percent of 80', splitBill: 'split 90 between 3', knapsack: 'knapsack', assignment: 'hungarian', shortestPath: 'dijkstra', roster: 'roster', simplex: 'simplex' };
  for (const s of SOLVERS) assert.equal(route(probes[s]).candidates[0]?.solver, s);
});
