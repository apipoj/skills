'use strict';
const TAX_RATE = 0.07;

function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function priceOrder(items) {
  const sub = subtotal(items);
  const tax = Math.round(sub * TAX_RATE * 100) / 100;
  return { subtotal: sub, discount: 0, tax, total: Math.round((sub + tax) * 100) / 100 };
}

module.exports = { priceOrder, subtotal, TAX_RATE };
