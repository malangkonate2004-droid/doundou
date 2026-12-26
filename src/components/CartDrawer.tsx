import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRODUCT_VARIANTS,
  WHATSAPP_NUMBER_DISPLAY,
  type VariantId,
} from '../data/products';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  formatFCFA,
  generateOrderNumber,
  getPaymentMethodLabel,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormErrors,
  type CheckoutFormValues,
  type ConfirmedOrder,
  type PaymentMethod,
} from '../utils/cart';
import { ProductPhoto } from './ProductPhoto';

interface CartDrawerProps {
  open: boolean;
  bag: CartItem[];
  lastOrder: ConfirmedOrder | null;
  onClose: () => void;
  onUpdateQty: (variantId: VariantId, delta: number) => void;
  onRemoveItem: (variantId: VariantId) => void;
  onOrderConfirmed: (order: ConfirmedOrder) => void;
}

type DrawerView = 'bag' | 'checkout' | 'confirmed';

const INITIAL_FORM: CheckoutFormValues = {
  fullName: '',
  phone: '',
  address: '',
  paymentMethod: 'cod',
};

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; note: string }[] = [
  { id: 'cod', label: 'Paiement à la livraison', note: 'Espèces à la réception' },
  { id: 'wave', label: 'Wave', note: 'Transfert mobile instantané' },
  { id: 'orange-money', label: 'Orange Money', note: 'Paiement mobile' },
];

export function CartDrawer({
  open,
  bag,
  lastOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [view, setView] = useState<DrawerView>('bag');
  const [form, setForm] = useState<CheckoutFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);

  const totals = calculateCartTotals(bag);
  const hasSoldOutItem = bag.some(
    (item) => PRODUCT_VARIANTS[item.variantId].soldOut
  );

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && view === 'confirmed' && !confirmedOrder) {
      setView('bag');
    }
    if (open && view === 'checkout' && bag.length === 0) {
      setView('bag');
    }
  }, [open, view, bag.length, confirmedOrder]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (hasSoldOutItem) return;
    const nextErrors = validateCheckoutForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const order: ConfirmedOrder = {
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      customerName: form.fullName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      paymentMethod: form.paymentMethod,
      items: bag.map((item) => {
        const product = PRODUCT_VARIANTS[item.variantId];
        return {
          variantId: item.variantId,
          shortName: product.shortName,
          qty: item.qty,
          unitPrice: product.price,
        };
      }),
      totals,
    };

    setErrors({});
    setConfirmedOrder(order);
    setForm(INITIAL_FORM);
    setView('confirmed');
    onOrderConfirmed(order);
  };

  const handleClose = () => {
    if (view === 'confirmed') {
      setView('bag');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={handleClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      {/* Slide-over panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-white border-l border-black/10 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-black/8 px-6 py-4">
          <div className="flex items-center gap-2.5">
            {view === 'checkout' ? (
              <button
                type="button"
                aria-label="Retour au panier"
                onClick={() => setView('bag')}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/12 text-[#0f0f11] hover:bg-neutral-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <h2
              id="cart-drawer-title"
              className="text-lg font-bold tracking-tight text-[#0f0f11]"
            >
              {view === 'bag' && `Panier (${totals.totalQty})`}
              {view === 'checkout' && 'Commande WhatsApp'}
              {view === 'confirmed' && 'Envoyer sur WhatsApp'}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Fermer le panier"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/12 text-[#0f0f11] hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {view === 'bag' && bag.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-5">
              <div className="space-y-2 max-w-[28ch]">
                <p className="text-base font-semibold text-[#0f0f11]">
                  Votre panier est vide.
                </p>
                <p className="text-sm text-neutral-500">
                  Choisissez l’édition Classic V ou Graffiti Edition à 5 000 FCFA
                  l’unité.
                </p>
              </div>
              <a
                href="#commander"
                onClick={handleClose}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0f0f11] px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800 transition-colors"
              >
                Choisir un bonnet
              </a>

              {lastOrder ? (
                <div className="mt-6 w-full rounded-xl border border-black/10 bg-[#fafafa] p-4 text-left space-y-1.5">
                  <div className="text-xs text-neutral-500">
                    Dernière commande enregistrée
                  </div>
                  <div className="flex items-center justify-between text-sm font-semibold text-[#0f0f11]">
                    <span className="font-mono">{lastOrder.orderNumber}</span>
                    <span className="font-mono tabular-nums">
                      {formatFCFA(lastOrder.totals.total)}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-600">
                    {lastOrder.customerName} · {lastOrder.createdAt}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {view === 'bag' && bag.length > 0 && (
            <div className="space-y-6">
              {/* Shipping threshold note */}
              <div className="rounded-xl border border-black/8 bg-[#fafafa] px-4 py-3 text-xs text-neutral-700">
                {totals.freeShippingEligible ? (
                  <span className="font-medium text-[#0f0f11]">
                    Livraison gratuite activée pour votre commande de{' '}
                    {totals.totalQty} bonnets.
                  </span>
                ) : (
                  <span>
                    Ajoutez{' '}
                    <strong className="font-semibold text-[#0f0f11]">
                      {totals.remainingForFreeShipping} bonnet supplémentaire
                    </strong>{' '}
                    pour bénéficier de la livraison offerte.
                  </span>
                )}
              </div>

              {/* Items */}
              <ul className="divide-y divide-black/8 border-y border-black/8">
                {bag.map((item) => {
                  const product = PRODUCT_VARIANTS[item.variantId];
                  return (
                    <li
                      key={item.variantId}
                      className="flex items-center gap-4 py-4"
                    >
                      <ProductPhoto
                        variant={product}
                        className="h-20 w-20 rounded-xl border border-black/8 shrink-0"
                      />

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-[#0f0f11]">
                                {product.shortName}
                              </h3>
                              {product.soldOut ? (
                                <span className="inline-flex items-center rounded-md bg-[#0f0f11] px-2 py-0.5 text-[10px] font-semibold leading-none tracking-[0.06em] text-white">
                                  SOLD OUT
                                </span>
                              ) : null}
                            </div>
                            <p className="text-xs text-neutral-500">
                              {product.silhouette} ·{' '}
                              <span className="font-mono tabular-nums">
                                {formatFCFA(product.price)}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            aria-label={`Retirer ${product.shortName} du panier`}
                            onClick={() => onRemoveItem(item.variantId)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-100 hover:text-[#0f0f11] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-lg border border-black/12 bg-[#fafafa]">
                            <button
                              type="button"
                              aria-label={`Diminuer la quantité de ${product.shortName}`}
                              onClick={() => onUpdateQty(item.variantId, -1)}
                              className="flex h-9 w-9 items-center justify-center text-[#0f0f11] hover:bg-neutral-200/60 transition-colors cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span
                              data-testid={`bag-qty-${item.variantId}`}
                              className="min-w-8 text-center font-mono text-xs font-bold tabular-nums text-[#0f0f11]"
                            >
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              disabled={product.soldOut}
                              aria-label={`Augmenter la quantité de ${product.shortName}`}
                              onClick={() => {
                                if (product.soldOut) return;
                                onUpdateQty(item.variantId, 1);
                              }}
                              className={`flex h-9 w-9 items-center justify-center text-[#0f0f11] transition-colors ${
                                product.soldOut
                                  ? 'opacity-40 cursor-not-allowed'
                                  : 'hover:bg-neutral-200/60 cursor-pointer'
                              }`}
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="font-mono text-sm font-bold tabular-nums text-[#0f0f11]">
                            {formatFCFA(product.price * item.qty)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {view === 'checkout' && (
            <form
              id="doundouu-checkout-form"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-medium text-[#0f0f11]"
                >
                  Nom complet
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, fullName: e.target.value }));
                    if (errors.fullName) {
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder="Ex. Moussa Diallo"
                  className="w-full min-h-11 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#0f0f11] placeholder:text-neutral-400 focus:border-[#0f0f11] focus:outline-none"
                />
                {errors.fullName ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {errors.fullName}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-phone"
                  className="block text-sm font-medium text-[#0f0f11]"
                >
                  Téléphone / WhatsApp
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, phone: e.target.value }));
                    if (errors.phone) {
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                    }
                  }}
                  placeholder="Ex. +221 77 000 00 00"
                  className="w-full min-h-11 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#0f0f11] placeholder:text-neutral-400 focus:border-[#0f0f11] focus:outline-none"
                />
                {errors.phone ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {errors.phone}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-address"
                  className="block text-sm font-medium text-[#0f0f11]"
                >
                  Quartier / Adresse de livraison
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, address: e.target.value }));
                    if (errors.address) {
                      setErrors((prev) => ({ ...prev, address: undefined }));
                    }
                  }}
                  placeholder="Ex. Plateau, Dakar — Rue Carnot"
                  className="w-full min-h-11 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#0f0f11] placeholder:text-neutral-400 focus:border-[#0f0f11] focus:outline-none"
                />
                {errors.address ? (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {errors.address}
                  </p>
                ) : null}
              </div>

              <fieldset className="space-y-2.5 pt-1">
                <legend className="text-sm font-medium text-[#0f0f11]">
                  Mode de paiement
                </legend>
                <div className="space-y-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const checked = form.paymentMethod === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                          checked
                            ? 'border-[#0f0f11] bg-[#fafafa]'
                            : 'border-black/10 bg-white hover:border-black/25'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={option.id}
                            checked={checked}
                            onChange={() =>
                              setForm((prev) => ({
                                ...prev,
                                paymentMethod: option.id,
                              }))
                            }
                            className="h-4 w-4 accent-[#0f0f11]"
                          />
                          <span className="text-sm font-medium text-[#0f0f11]">
                            {option.label}
                          </span>
                        </span>
                        <span className="text-xs text-neutral-500">
                          {option.note}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Compact order recap */}
              <div className="rounded-xl border border-black/8 bg-[#fafafa] p-4 space-y-2 text-xs">
                <div className="font-semibold text-[#0f0f11]">
                  Récapitulatif ({totals.totalQty} bonnet
                  {totals.totalQty > 1 ? 's' : ''})
                </div>
                {bag.map((item) => {
                  const product = PRODUCT_VARIANTS[item.variantId];
                  return (
                    <div
                      key={item.variantId}
                      className="flex items-center justify-between text-neutral-600"
                    >
                      <span>
                        {item.qty} × {product.shortName}
                      </span>
                      <span className="font-mono tabular-nums text-[#0f0f11]">
                        {formatFCFA(product.price * item.qty)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </form>
          )}

          {view === 'confirmed' && confirmedOrder && (() => {
            const waMessage = buildWhatsAppOrderMessage(confirmedOrder);
            const waUrl = buildWhatsAppUrl(waMessage);
            const handleCopy = async () => {
              try {
                await navigator.clipboard.writeText(waMessage);
                setCopiedMessage(true);
                window.setTimeout(() => setCopiedMessage(false), 2000);
              } catch {
                setCopiedMessage(false);
              }
            };

            return (
              <div className="space-y-6">
                <div className="rounded-2xl border border-black/10 bg-[#fafafa] p-5 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#0f0f11]">
                    <CheckCircle2
                      className="h-5 w-5 text-[#15803d] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-base font-bold">
                      Commande {confirmedOrder.orderNumber} prête
                    </span>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    Merci {confirmedOrder.customerName}. Envoyez votre
                    récapitulatif sur notre WhatsApp{' '}
                    <span className="font-mono font-semibold text-[#0f0f11]">
                      {WHATSAPP_NUMBER_DISPLAY}
                    </span>{' '}
                    pour valider la livraison.
                  </p>
                  <div className="pt-1 flex flex-col gap-2.5">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="whatsapp-send-link"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#15803d] px-5 py-3 text-sm font-medium text-white hover:bg-[#166534] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Ouvrir WhatsApp ({WHATSAPP_NUMBER_DISPLAY})</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2.5 text-xs font-medium text-[#0f0f11] hover:bg-neutral-100 transition-colors cursor-pointer"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                          <span>Message copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copier le message de commande</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <dl className="divide-y divide-black/8 border-y border-black/8 text-sm">
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-neutral-500">Client</dt>
                    <dd className="font-medium text-[#0f0f11]">
                      {confirmedOrder.customerName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-neutral-500">Téléphone</dt>
                    <dd className="font-mono tabular-nums text-[#0f0f11]">
                      {confirmedOrder.phone}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-neutral-500">Livraison</dt>
                    <dd className="text-right font-medium text-[#0f0f11]">
                      {confirmedOrder.address}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <dt className="text-neutral-500">Paiement</dt>
                    <dd className="font-medium text-[#0f0f11]">
                      {getPaymentMethodLabel(confirmedOrder.paymentMethod)}
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2 text-sm">
                  {confirmedOrder.items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex items-center justify-between text-neutral-700"
                    >
                      <span>
                        {item.qty} × Bonnet {item.shortName}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#0f0f11]">
                        {formatFCFA(item.unitPrice * item.qty)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between border-t border-black/8 pt-3 text-base font-bold text-[#0f0f11]">
                    <span>Total à régler</span>
                    <span className="font-mono tabular-nums">
                      {formatFCFA(confirmedOrder.totals.total)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Footer */}
        {view === 'bag' && bag.length > 0 && (
          <div className="border-t border-black/8 bg-[#fafafa] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-neutral-600">
                <span>Sous-total</span>
                <span
                  data-testid="drawer-subtotal"
                  className="font-mono tabular-nums text-[#0f0f11]"
                >
                  {formatFCFA(totals.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-600">
                <span>Livraison</span>
                <span
                  data-testid="drawer-shipping"
                  className="font-mono tabular-nums text-[#0f0f11]"
                >
                  {totals.shippingFee === 0
                    ? 'Offerte'
                    : formatFCFA(totals.shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-black/8 pt-2.5 text-base font-bold text-[#0f0f11]">
                <span>Total</span>
                <span
                  data-testid="drawer-total"
                  className="font-mono tabular-nums"
                >
                  {formatFCFA(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={hasSoldOutItem}
              onClick={() => {
                if (hasSoldOutItem) return;
                setView('checkout');
              }}
              className={`flex w-full min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-6 py-3 text-sm font-medium text-white transition-all ${
                hasSoldOutItem
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-[#166534] active:scale-[0.99] cursor-pointer'
              }`}
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Commander sur WhatsApp — {formatFCFA(totals.total)}</span>
            </button>
          </div>
        )}

        {view === 'checkout' && (
          <div className="border-t border-black/8 bg-[#fafafa] px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-600">
              <span>WhatsApp DOUNDOUU</span>
              <span className="font-mono font-semibold text-[#0f0f11]">
                {WHATSAPP_NUMBER_DISPLAY}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm font-bold text-[#0f0f11]">
              <span>Total commande</span>
              <span className="font-mono tabular-nums">
                {formatFCFA(totals.total)}
              </span>
            </div>
            <button
              type="submit"
              disabled={hasSoldOutItem}
              form="doundouu-checkout-form"
              className={`flex w-full min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-6 py-3 text-sm font-medium text-white transition-all ${
                hasSoldOutItem
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:bg-[#166534] active:scale-[0.99] cursor-pointer'
              }`}
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Préparer le message WhatsApp</span>
            </button>
          </div>
        )}

        {view === 'confirmed' && (
          <div className="border-t border-black/8 bg-[#fafafa] px-6 py-5">
            <button
              type="button"
              onClick={handleClose}
              className="w-full min-h-12 rounded-lg border border-black/15 bg-white px-6 py-3 text-sm font-medium text-[#0f0f11] hover:bg-neutral-100 transition-colors cursor-pointer"
            >
              Retour à la boutique
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
