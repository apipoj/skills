'use strict';
const store = require('./store');

async function createOrder(userId, items, { payment }) {
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const charge = await payment.charge(userId, total);
  const order = { id: store.nextId(), userId, items, total, chargeId: charge.id };
  store.orders.push(order);
  return order;
}

module.exports = { createOrder };
