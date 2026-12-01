'use strict';
const { createOrder } = require('./orders');

class TimeoutError extends Error {}

async function withRetry(fn, attempts = 3) {
  let last;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      if (!(err instanceof TimeoutError)) throw err;
      last = err;
    }
  }
  throw last;
}

function placeOrder(userId, items, { payment }) {
  return withRetry(() => createOrder(userId, items, { payment }));
}

module.exports = { placeOrder, withRetry, TimeoutError };
