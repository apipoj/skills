'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { priceOrder } = require('../src/pricing');

test('prices an order with tax', () => {
  const r = priceOrder([{ sku: 'a', price: 10, qty: 3 }]);
  assert.deepEqual(r, { subtotal: 30, discount: 0, tax: 2.1, total: 32.1 });
});
