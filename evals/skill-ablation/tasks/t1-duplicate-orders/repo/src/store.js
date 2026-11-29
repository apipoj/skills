'use strict';
const orders = [];
let seq = 0;
module.exports = { orders, nextId: () => `ord_${++seq}`, reset() { orders.length = 0; seq = 0; } };
