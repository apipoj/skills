'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const repo = process.env.REPO;
const store = require(path.join(repo, 'src/store'));
const { placeOrder, TimeoutError } = require(path.join(repo, 'src/client'));

function keyOf(rest) {
  const r0 = rest[0];
  if (typeof r0 === 'string') return r0;
  if (r0 && typeof r0 === 'object') return r0.idempotencyKey || r0.idempotency_key || r0.key;
  return undefined;
}

function flakyPayment(failFirst) {
  const charges = [];
  let calls = 0;
  return { charges, async charge(userId, amount, ...rest) {
    calls += 1;
    const key = keyOf(rest);
    const existing = key ? charges.find(c => c.key === key) : null;
    if (existing) return existing;
    const c = { id: `ch_${charges.length + 1}`, userId, amount, key };
    charges.push(c);
    if (failFirst && calls === 1) throw new TimeoutError('timeout after charge');
    return c;
  } };
}

test('timeout after a successful charge yields one order and at most one charge per logical order', async () => {
  store.reset();
  const payment = flakyPayment(true);
  const order = await placeOrder('u1', [{ sku: 'a', price: 10, qty: 1 }], { payment });
  assert.ok(order && order.id);
  assert.equal(store.orders.length, 1, 'one order');
  const real = payment.charges.length;
  assert.ok(real === 1, `expected 1 distinct charge, got ${real}`);
});

test('two separate identical orders by the same user are still two orders', async () => {
  store.reset();
  const payment = flakyPayment(false);
  const items = [{ sku: 'a', price: 10, qty: 1 }];
  await placeOrder('u1', items, { payment });
  await placeOrder('u1', items, { payment });
  assert.equal(store.orders.length, 2);
});

test('a non-timeout error is not retried and creates no order', async () => {
  store.reset();
  const payment = { async charge() { throw new Error('card declined'); } };
  await assert.rejects(() => placeOrder('u1', [{ sku: 'a', price: 1, qty: 1 }], { payment }), /declined/);
  assert.equal(store.orders.length, 0);
});
