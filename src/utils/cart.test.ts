import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDuoToBag,
  addVariantToBag,
  buildQuickWhatsAppUrl,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  formatFCFA,
  removeBagItem,
  updateBagItemQty,
  validateCheckoutForm,
  type ConfirmedOrder,
} from './cart';

test('formatFCFA formats thousands cleanly with FCFA unit', () => {
  assert.equal(formatFCFA(5000), '5 000 FCFA');
  assert.equal(formatFCFA(10000), '10 000 FCFA');
  assert.equal(formatFCFA(1500), '1 500 FCFA');
  assert.equal(formatFCFA(0), '0 FCFA');
});

test('addVariantToBag adds available variant and rejects sold-out classic-v', () => {
  const soldOutAttempt = addVariantToBag([], 'classic-v', 1);
  assert.deepEqual(soldOutAttempt, []);

  const step1 = addVariantToBag([], 'graffiti-edition', 1);
  assert.deepEqual(step1, [{ variantId: 'graffiti-edition', qty: 1 }]);

  const step2 = addVariantToBag(step1, 'graffiti-edition', 2);
  assert.deepEqual(step2, [{ variantId: 'graffiti-edition', qty: 3 }]);

  const step3 = addVariantToBag(step2, 'classic-v', 1);
  assert.deepEqual(step3, [{ variantId: 'graffiti-edition', qty: 3 }]);
});

test('addDuoToBag does not add items when classic-v is sold out', () => {
  const bag = addDuoToBag([]);
  assert.deepEqual(bag, []);
});

test('calculateCartTotals applies standard shipping for 1 beanie and free shipping for 2+', () => {
  const oneItem = calculateCartTotals([{ variantId: 'graffiti-edition', qty: 1 }]);
  assert.equal(oneItem.subtotal, 5000);
  assert.equal(oneItem.shippingFee, 1500);
  assert.equal(oneItem.freeShippingEligible, false);
  assert.equal(oneItem.remainingForFreeShipping, 1);
  assert.equal(oneItem.total, 6500);

  const twoItems = calculateCartTotals([{ variantId: 'graffiti-edition', qty: 2 }]);
  assert.equal(twoItems.subtotal, 10000);
  assert.equal(twoItems.shippingFee, 0);
  assert.equal(twoItems.freeShippingEligible, true);
  assert.equal(twoItems.total, 10000);

  const empty = calculateCartTotals([]);
  assert.equal(empty.total, 0);
  assert.equal(empty.shippingFee, 0);
});

test('updateBagItemQty prevents incrementing sold-out classic-v and removes items reaching zero', () => {
  const initial = [
    { variantId: 'classic-v' as const, qty: 2 },
    { variantId: 'graffiti-edition' as const, qty: 1 },
  ];
  const blockedIncrement = updateBagItemQty(initial, 'classic-v', 1);
  assert.deepEqual(blockedIncrement, initial);

  const updated = updateBagItemQty(initial, 'graffiti-edition', -1);
  assert.deepEqual(updated, [{ variantId: 'classic-v', qty: 2 }]);

  const removed = removeBagItem(updated, 'classic-v');
  assert.deepEqual(removed, []);
});

test('validateCheckoutForm catches empty fields and accepts valid customer input', () => {
  const invalid = validateCheckoutForm({
    fullName: 'A',
    phone: '123',
    address: 'Dkr',
    paymentMethod: 'cod',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);

  const valid = validateCheckoutForm({
    fullName: 'Moussa Diallo',
    phone: '+221 77 394 38 37',
    address: 'Plateau, Dakar',
    paymentMethod: 'wave',
  });
  assert.deepEqual(valid, {});
});

test('WhatsApp order message and URL target +221 77 394 38 37 with 5 000 FCFA pricing', () => {
  const order: ConfirmedOrder = {
    orderNumber: 'DN-2048',
    createdAt: '20 décembre 2026',
    customerName: 'Awa Ndiaye',
    phone: '+221 77 111 22 33',
    address: 'Mermoz, Dakar',
    paymentMethod: 'wave',
    items: [
      {
        variantId: 'classic-v',
        shortName: 'Classic V',
        qty: 1,
        unitPrice: 5000,
      },
    ],
    totals: calculateCartTotals([{ variantId: 'classic-v', qty: 1 }]),
  };

  const message = buildWhatsAppOrderMessage(order);
  assert.match(message, /DN-2048/);
  assert.match(message, /Classic V \(5 000 FCFA\)/);
  assert.match(message, /Total : 6 500 FCFA/);
  assert.match(message, /Wave/);

  const url = buildWhatsAppUrl(message);
  assert.ok(url.startsWith('https://wa.me/221773943837?text='));

  const quickUrl = buildQuickWhatsAppUrl('graffiti-edition', 2);
  assert.ok(quickUrl.startsWith('https://wa.me/221773943837?text='));
  assert.match(decodeURIComponent(quickUrl), /10 000 FCFA/);
  assert.match(decodeURIComponent(quickUrl), /Offerte/);
});
