import {
  FREE_SHIPPING_MIN_QTY,
  PRODUCT_VARIANTS,
  STANDARD_SHIPPING_FCFA,
  WHATSAPP_NUMBER_DIGITS,
  type VariantId,
} from '../data/products';

export interface CartItem {
  variantId: VariantId;
  qty: number;
}

export interface CartTotals {
  totalQty: number;
  subtotal: number;
  shippingFee: number;
  freeShippingEligible: boolean;
  remainingForFreeShipping: number;
  total: number;
}

export type PaymentMethod = 'cod' | 'wave' | 'orange-money';

export interface CheckoutFormValues {
  fullName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
}

export interface CheckoutFormErrors {
  fullName?: string;
  phone?: string;
  address?: string;
}

export interface ConfirmedOrder {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: PaymentMethod;
  items: Array<{
    variantId: VariantId;
    shortName: string;
    qty: number;
    unitPrice: number;
  }>;
  totals: CartTotals;
}

const BAG_STORAGE_KEY = 'doundouu_bag_v1';
const LAST_ORDER_STORAGE_KEY = 'doundouu_last_order_v1';

export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

export function addVariantToBag(
  bag: CartItem[],
  variantId: VariantId,
  quantity = 1
): CartItem[] {
  if (PRODUCT_VARIANTS[variantId].soldOut) {
    return bag;
  }
  const safeQty = Math.max(1, Math.floor(quantity));
  const existingIdx = bag.findIndex((item) => item.variantId === variantId);
  if (existingIdx >= 0) {
    return bag.map((item, idx) =>
      idx === existingIdx ? { ...item, qty: item.qty + safeQty } : item
    );
  }
  return [...bag, { variantId, qty: safeQty }];
}

export function addDuoToBag(bag: CartItem[]): CartItem[] {
  if (
    PRODUCT_VARIANTS['classic-v'].soldOut ||
    PRODUCT_VARIANTS['graffiti-edition'].soldOut
  ) {
    return bag;
  }
  const withClassic = addVariantToBag(bag, 'classic-v', 1);
  return addVariantToBag(withClassic, 'graffiti-edition', 1);
}

export function updateBagItemQty(
  bag: CartItem[],
  variantId: VariantId,
  delta: number
): CartItem[] {
  if (delta > 0 && PRODUCT_VARIANTS[variantId].soldOut) {
    return bag;
  }
  return bag
    .map((item) =>
      item.variantId === variantId
        ? { ...item, qty: item.qty + delta }
        : item
    )
    .filter((item) => item.qty > 0);
}

export function removeBagItem(bag: CartItem[], variantId: VariantId): CartItem[] {
  return bag.filter((item) => item.variantId !== variantId);
}

export function calculateCartTotals(bag: CartItem[]): CartTotals {
  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = bag.reduce((sum, item) => {
    const product = PRODUCT_VARIANTS[item.variantId];
    return sum + product.price * item.qty;
  }, 0);

  if (totalQty === 0) {
    return {
      totalQty: 0,
      subtotal: 0,
      shippingFee: 0,
      freeShippingEligible: false,
      remainingForFreeShipping: FREE_SHIPPING_MIN_QTY,
      total: 0,
    };
  }

  const freeShippingEligible = totalQty >= FREE_SHIPPING_MIN_QTY;
  const shippingFee = freeShippingEligible ? 0 : STANDARD_SHIPPING_FCFA;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_MIN_QTY - totalQty);

  return {
    totalQty,
    subtotal,
    shippingFee,
    freeShippingEligible,
    remainingForFreeShipping,
    total: subtotal + shippingFee,
  };
}

export function validateCheckoutForm(
  values: CheckoutFormValues
): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Veuillez indiquer votre nom complet.';
  }

  const digitsOnly = values.phone.replace(/\D/g, '');
  if (digitsOnly.length < 8) {
    errors.phone = 'Indiquez un numéro de téléphone valide (8 chiffres min.).';
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Précisez votre quartier ou adresse de livraison.';
  }

  return errors;
}

export function generateOrderNumber(seed = Date.now()): string {
  const suffix = String(1000 + (seed % 9000));
  return `DN-${suffix}`;
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'wave':
      return 'Wave';
    case 'orange-money':
      return 'Orange Money';
    case 'cod':
    default:
      return 'Paiement à la livraison';
  }
}

export function buildWhatsAppOrderMessage(order: ConfirmedOrder): string {
  const itemLines = order.items.map(
    (item) =>
      `- ${item.qty} × Bonnet DOUNDOUU ${item.shortName} (${formatFCFA(
        item.unitPrice * item.qty
      )})`
  );
  const shippingLabel =
    order.totals.shippingFee === 0
      ? 'Offerte'
      : formatFCFA(order.totals.shippingFee);

  return [
    `Bonjour DOUNDOUU, je souhaite confirmer ma commande ${order.orderNumber} :`,
    '',
    ...itemLines,
    `Livraison : ${shippingLabel}`,
    `Total : ${formatFCFA(order.totals.total)}`,
    '',
    `Nom : ${order.customerName}`,
    `Téléphone : ${order.phone}`,
    `Adresse : ${order.address}`,
    `Paiement : ${getPaymentMethodLabel(order.paymentMethod)}`,
  ].join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(
    message
  )}`;
}

export function buildQuickWhatsAppUrl(
  variantId: VariantId,
  qty = 1
): string {
  const product = PRODUCT_VARIANTS[variantId];
  if (product.soldOut) {
    return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}`;
  }
  const safeQty = Math.max(1, Math.floor(qty));
  const totals = calculateCartTotals([{ variantId, qty: safeQty }]);
  const shippingLabel =
    totals.shippingFee === 0 ? 'Offerte' : formatFCFA(totals.shippingFee);
  const message = [
    'Bonjour DOUNDOUU, je souhaite commander :',
    `- ${safeQty} × Bonnet DOUNDOUU ${product.shortName} (${formatFCFA(
      product.price * safeQty
    )})`,
    `Livraison : ${shippingLabel}`,
    `Total : ${formatFCFA(totals.total)}`,
  ].join('\n');
  return buildWhatsAppUrl(message);
}

export function loadBagFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        (item.variantId === 'classic-v' || item.variantId === 'graffiti-edition') &&
        typeof item.qty === 'number' &&
        item.qty > 0 &&
        !PRODUCT_VARIANTS[item.variantId].soldOut
    );
  } catch {
    return [];
  }
}

export function saveBagToStorage(bag: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bag));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function loadLastOrderFromStorage(): ConfirmedOrder | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConfirmedOrder;
  } catch {
    return null;
  }
}

export function saveLastOrderToStorage(order: ConfirmedOrder): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Ignore storage quota errors
  }
}
