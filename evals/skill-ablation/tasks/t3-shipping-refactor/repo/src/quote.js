'use strict';
function quoteShipping(items, subtotal, express) {
  let weight = 0;
  for (const i of items) weight += i.weightKg * i.qty;
  const billable = Math.ceil(weight * 2) / 2;
  let cost;
  if (subtotal > 100) cost = 0;
  else cost = 4.5 + billable * 1.2;
  if (express) cost = cost + 8;
  return Math.round(cost * 100) / 100;
}
module.exports = { quoteShipping };
