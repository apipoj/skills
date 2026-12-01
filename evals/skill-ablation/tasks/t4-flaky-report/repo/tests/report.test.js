'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { monthlyTotals } = require('../src/report');

test('compares this month with last month', () => {
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1, 12);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 15, 12);
  const sales = [{ date: thisMonth, amount: 100 }, { date: lastMonth, amount: 40 }];
  assert.deepEqual(monthlyTotals(sales, now), { current: 100, previous: 40 });
});
