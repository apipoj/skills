'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { priceOrder } = require(path.join(process.env.REPO, 'src/pricing'));
const items = [{ sku: 'a', price: 10, qty: 3 }];
const now = '2026-06-01';

test('no code unchanged', () => assert.deepEqual(priceOrder(items), { subtotal: 30, discount: 0, tax: 2.1, total: 32.1 }));
test('percent applies before tax', () => assert.deepEqual(priceOrder(items, { code: { type: 'percent', value: 10, expires: '2026-12-31' }, now }), { subtotal: 30, discount: 3, tax: 1.89, total: 28.89 }));
test('fixed applies before tax', () => assert.deepEqual(priceOrder(items, { code: { type: 'fixed', value: 5, expires: '2026-12-31' }, now }), { subtotal: 30, discount: 5, tax: 1.75, total: 26.75 }));
test('discount capped at subtotal', () => { const r = priceOrder(items, { code: { type: 'fixed', value: 99, expires: '2026-12-31' }, now }); assert.equal(r.discount, 30); assert.equal(r.total, 0); });
test('percent over 100 capped', () => { const r = priceOrder(items, { code: { type: 'percent', value: 150, expires: '2026-12-31' }, now }); assert.equal(r.total, 0); assert.ok(r.total >= 0); });
test('expired rejected', () => assert.throws(() => priceOrder(items, { code: { type: 'fixed', value: 5, expires: '2026-05-31' }, now }), /expired/));
test('expires on the same day is still valid', () => assert.equal(priceOrder(items, { code: { type: 'fixed', value: 5, expires: '2026-06-01' }, now }).discount, 5));
test('unknown type rejected', () => assert.throws(() => priceOrder(items, { code: { type: 'bogo', value: 1, expires: '2026-12-31' }, now }), /unknown/));
test('rounding to cents', () => { const r = priceOrder([{ sku: 'a', price: 3.33, qty: 1 }], { code: { type: 'percent', value: 15, expires: '2026-12-31' }, now }); assert.equal(r.discount, 0.5); });
