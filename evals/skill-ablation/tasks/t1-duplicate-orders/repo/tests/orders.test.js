'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const store = require('../src/store');
const { placeOrder } = require('../src/client');

function fakePayment() {
  const charges = [];
  return { charges, async charge(userId, amount) { const c = { id: `ch_${charges.length + 1}`, userId, amount }; charges.push(c); return c; } };
}

test('places an order and charges once', async () => {
  store.reset();
  const payment = fakePayment();
  const order = await placeOrder('u1', [{ sku: 'a', price: 10, qty: 2 }], { payment });
  assert.equal(order.total, 20);
  assert.equal(store.orders.length, 1);
  assert.equal(payment.charges.length, 1);
});
