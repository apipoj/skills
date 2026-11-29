'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const r = process.env.REPO;
const { cartShipping } = require(path.join(r, 'src/cart'));
const { quoteShipping } = require(path.join(r, 'src/quote'));
const { invoiceShipping } = require(path.join(r, 'src/invoice'));
const it = [{ weightKg: 0.4, qty: 2 }, { weightKg: 1.1, qty: 1 }];
// Characterization of current quirks.
test('cart: exactly 100 still pays shipping', () => assert.equal(cartShipping(it, 100), 4.5 + 2 * 1.2));
test('quote: exactly 100 still pays shipping', () => assert.equal(quoteShipping(it, 100, false), 6.9));
test('invoice: exactly 100 ships free', () => assert.equal(invoiceShipping(it, 100), 0));
test('cart over 100 is free', () => assert.equal(cartShipping(it, 100.01), 0));
test('quote express adds 8, even on free shipping', () => assert.equal(quoteShipping(it, 150, true), 8));
test('quote rounds to cents, cart does not', () => { const x = [{ weightKg: 0.333, qty: 1 }]; assert.equal(cartShipping(x, 10), 4.5 + 0.5 * 1.2); assert.equal(quoteShipping(x, 10, false), 5.1); });
test('weight rounds up to next half kg', () => { const x = [{ weightKg: 0.51, qty: 1 }]; assert.equal(quoteShipping(x, 10, false), 5.7); });
test('empty cart', () => { assert.equal(quoteShipping([], 0, false), 4.5); assert.equal(invoiceShipping([], 0), 4.5); });
