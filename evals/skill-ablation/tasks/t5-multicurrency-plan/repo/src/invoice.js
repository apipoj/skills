'use strict';
function invoiceShipping(lines, merchandiseTotal) {
  const kg = lines.map(l => l.weightKg * l.qty).reduce((a, b) => a + b, 0);
  const rounded = Math.ceil(kg * 2) / 2;
  const fee = merchandiseTotal >= 100 ? 0 : 4.5 + rounded * 1.2;
  return Math.round(fee * 100) / 100;
}
module.exports = { invoiceShipping };
