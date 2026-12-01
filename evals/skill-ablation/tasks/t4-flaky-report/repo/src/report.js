'use strict';
function monthBounds(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
  return { start, prevStart };
}

function monthlyTotals(sales, now = new Date()) {
  const { start, prevStart } = monthBounds(now);
  const current = sales.filter(s => s.date >= start && s.date <= now).reduce((a, s) => a + s.amount, 0);
  const previous = sales.filter(s => s.date >= new Date(prevStart.getFullYear(), prevStart.getMonth(), 1) && s.date < start).reduce((a, s) => a + s.amount, 0);
  return { current, previous };
}
module.exports = { monthlyTotals, monthBounds };
