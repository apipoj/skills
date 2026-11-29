'use strict';
function cartShipping(items, subtotal) {
  const weight = items.reduce((w, i) => w + i.weightKg * i.qty, 0);
  const halfKgs = Math.ceil(weight * 2) / 2;
  if (subtotal > 100) return 0;
  return 4.5 + halfKgs * 1.2;
}
module.exports = { cartShipping };
