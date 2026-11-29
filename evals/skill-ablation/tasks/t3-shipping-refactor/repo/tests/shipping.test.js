'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cartShipping } = require('../src/cart');
const { quoteShipping } = require('../src/quote');
const { invoiceShipping } = require('../src/invoice');
const items = [{ weightKg: 0.4, qty: 2 }];

test('cart', () => assert.equal(cartShipping(items, 50), 4.5 + 1 * 1.2));
test('quote', () => assert.equal(quoteShipping(items, 50, false), 5.7));
test('invoice', () => assert.equal(invoiceShipping(items, 50), 5.7));
