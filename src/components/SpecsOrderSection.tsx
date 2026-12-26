import { useState } from 'react';
import { Minus, Plus, Check, MessageCircle } from 'lucide-react';
import {
  PRODUCT_VARIANTS,
  TECHNICAL_SPECS,
  UNIT_PRICE_FCFA,
  VARIANT_LIST,
  WHATSAPP_NUMBER_DIGITS,
  WHATSAPP_NUMBER_DISPLAY,
  type VariantId,
} from '../data/products';
import { buildQuickWhatsAppUrl, formatFCFA } from '../utils/cart';
import { ProductPhoto } from './ProductPhoto';

interface SpecsOrderSectionProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onAddToBag: (id: VariantId, qty: number) => void;
  onAddDuo: () => void;
}

export function SpecsOrderSection({
  selectedVariant,
  onSelectVariant,
  onAddToBag,
  onAddDuo,
}: SpecsOrderSectionProps) {
  const [qty, setQty] = useState<number>(1);
  const [specPreview, setSpecPreview] = useState<VariantId>('classic-v');

  const activeOrderProduct = PRODUCT_VARIANTS[selectedVariant];
  const activeSpecProduct = PRODUCT_VARIANTS[specPreview];
  const effectiveQty = activeOrderProduct.soldOut ? 1 : qty;
  const lineTotal = activeOrderProduct.price * effectiveQty;
  const duoSoldOut =
    PRODUCT_VARIANTS['classic-v'].soldOut ||
    PRODUCT_VARIANTS['graffiti-edition'].soldOut;

  return (
    <>
      {/* SECTION 3: Technical Specs & Detail Craftsmanship */}
      <section
        id="specs"
        className="scroll-mt-16 border-b border-black/8 bg-[#fafafa] py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12">
            {/* Left close-up craft visual */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-black/8 bg-[#f0f0f0] p-4 sm:p-5">
                <ProductPhoto
                  variant={activeSpecProduct}
                  zoomed
                  className="w-full aspect-square rounded-xl"
                />
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/8 pt-3.5">
                  <span className="text-xs text-neutral-600">
                    {activeSpecProduct.detailCaption}
                  </span>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Inspecter le détail du marquage"
                className="grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-200/70 p-1"
              >
                {VARIANT_LIST.map((variant) => {
                  const isActive = specPreview === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSpecPreview(variant.id)}
                      className={`min-h-10 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-white text-[#0f0f11] shadow-xs'
                          : 'text-neutral-600 hover:text-[#0f0f11]'
                      }`}
                    >
                      Détail {variant.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right crisp specification sheet */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-neutral-500">
                  03. Fiche technique
                </p>
                <h2 className="text-[clamp(1.85rem,3vw,2.75rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#0f0f11] [text-wrap:balance]">
                  Conçu pour tenir sa forme.
                </h2>
                <p className="max-w-[54ch] text-sm sm:text-base leading-relaxed text-neutral-600">
                  Une maille dense, respirante et douce au contact du front,
                  pensée pour conserver sa tenue lavage après lavage.
                </p>
              </div>

              <dl className="divide-y divide-black/8 border-y border-black/8">
                {TECHNICAL_SPECS.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 py-4 text-sm"
                  >
                    <dt className="sm:col-span-4 text-neutral-500">
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-8 font-medium text-[#0f0f11] tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Contiguous Purchase Module / Configurator */}
      <section
        id="commander"
        className="scroll-mt-16 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-10 lg:gap-12">
            {/* Sticky Left Gallery */}
            <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
              <div className="relative rounded-2xl border border-black/8 bg-[#f0f0f0] p-6 sm:p-10">
                {activeOrderProduct.soldOut ? (
                  <span className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center rounded-md bg-[#0f0f11] px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.06em] text-white">
                    SOLD OUT
                  </span>
                ) : null}
                <ProductPhoto
                  variant={activeOrderProduct}
                  className="w-full max-w-[460px] mx-auto aspect-[1277/1232]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {VARIANT_LIST.map((variant) => {
                  const isSelected = variant.id === selectedVariant;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onSelectVariant(variant.id)}
                      aria-label={`Afficher ${variant.shortName}`}
                      className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#0f0f11] bg-[#fafafa]'
                          : 'border-black/10 bg-white hover:border-black/25'
                      }`}
                    >
                      <ProductPhoto
                        variant={variant}
                        className="h-14 w-14 rounded-lg shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0f0f11] truncate">
                          {variant.shortName}
                        </div>
                        <div className="font-mono text-xs tabular-nums text-neutral-500">
                          {formatFCFA(variant.price)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="lg:col-span-6 space-y-7 rounded-2xl border border-black/10 bg-[#fafafa] p-6 sm:p-8">
              <div className="space-y-2 border-b border-black/8 pb-6">
                <div className="flex items-center gap-2 text-xs text-neutral-500">
                  <span>DOUNDOUU</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeOrderProduct.availability}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{activeOrderProduct.sku}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0f0f11]">
                  {activeOrderProduct.name}
                </h2>
                <div className="flex items-baseline gap-3 pt-1">
                  <span
                    data-testid="configurator-price"
                    className="font-mono text-2xl font-bold tabular-nums text-[#0f0f11]"
                  >
                    {formatFCFA(activeOrderProduct.price)}
                  </span>
                  <span className="text-xs text-neutral-500">
                    Taille unique extensible (54 – 61 cm)
                  </span>
                </div>
              </div>

              {/* Variant selection */}
              <div className="space-y-3">
                <span className="block text-sm font-medium text-[#0f0f11]">
                  Édition
                </span>
                <div
                  role="radiogroup"
                  aria-label="Sélection de l'édition à commander"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {VARIANT_LIST.map((variant) => {
                    const isSelected = variant.id === selectedVariant;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelectVariant(variant.id)}
                        className={`flex min-h-14 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#0f0f11] bg-white'
                            : 'border-black/10 bg-white/60 hover:border-black/25'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0f0f11]">
                            {variant.shortName}
                          </div>
                          <div className="text-xs text-neutral-500">
                            {variant.silhouette}
                          </div>
                        </div>
                        {isSelected ? (
                          <Check
                            className="h-4 w-4 text-[#0f0f11] shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity stepper */}
              <div className="flex items-center justify-between gap-4 border-y border-black/8 py-5">
                <div>
                  <span className="block text-sm font-medium text-[#0f0f11]">
                    Quantité
                  </span>
                  <span className="text-xs text-neutral-500">
                    Livraison offerte dès 2 bonnets commandés
                  </span>
                </div>

                <div className="inline-flex items-center rounded-lg border border-black/15 bg-white">
                  <button
                    type="button"
                    disabled={activeOrderProduct.soldOut}
                    aria-label="Diminuer la quantité"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className={`flex h-11 w-11 items-center justify-center text-[#0f0f11] transition-colors ${
                      activeOrderProduct.soldOut
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-neutral-100 cursor-pointer'
                    }`}
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    data-testid="configurator-qty"
                    className="min-w-10 text-center font-mono text-sm font-bold tabular-nums text-[#0f0f11]"
                  >
                    {effectiveQty}
                  </span>
                  <button
                    type="button"
                    disabled={activeOrderProduct.soldOut}
                    aria-label="Augmenter la quantité"
                    onClick={() => setQty((prev) => Math.min(10, prev + 1))}
                    className={`flex h-11 w-11 items-center justify-center text-[#0f0f11] transition-colors ${
                      activeOrderProduct.soldOut
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-neutral-100 cursor-pointer'
                    }`}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Primary Add CTA + Duo Shortcut + Direct WhatsApp */}
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={activeOrderProduct.soldOut}
                  onClick={() => {
                    if (activeOrderProduct.soldOut) return;
                    onAddToBag(selectedVariant, qty);
                    setQty(1);
                  }}
                  className={`w-full min-h-12 rounded-lg bg-[#0f0f11] px-6 py-3.5 text-sm font-medium text-white transition-all duration-150 whitespace-nowrap ${
                    activeOrderProduct.soldOut
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-neutral-800 active:scale-[0.99] cursor-pointer'
                  }`}
                >
                  {activeOrderProduct.soldOut
                    ? 'Sold out'
                    : `Ajouter au panier — ${formatFCFA(lineTotal)}`}
                </button>

                {activeOrderProduct.soldOut ? (
                  <button
                    type="button"
                    disabled
                    className="flex w-full min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-5 py-3 text-sm font-medium text-white opacity-50 whitespace-nowrap cursor-not-allowed"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Commander sur WhatsApp — {formatFCFA(lineTotal)}</span>
                  </button>
                ) : (
                  <a
                    href={buildQuickWhatsAppUrl(selectedVariant, qty)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full min-h-12 items-center justify-center gap-2 rounded-lg bg-[#15803d] px-5 py-3 text-sm font-medium text-white hover:bg-[#166534] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Commander sur WhatsApp — {formatFCFA(lineTotal)}</span>
                  </a>
                )}

                <button
                  type="button"
                  disabled={duoSoldOut}
                  onClick={() => {
                    if (duoSoldOut) return;
                    onAddDuo();
                  }}
                  className={`w-full min-h-12 rounded-lg border border-black/15 bg-white px-5 py-3 text-sm font-medium text-[#0f0f11] transition-colors ${
                    duoSoldOut
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-[#a61e80] hover:text-[#a61e80] cursor-pointer'
                  }`}
                >
                  Ajouter le duo (Classic V + Graffiti) —{' '}
                  {formatFCFA(UNIT_PRICE_FCFA * 2)}
                </button>
              </div>

              {/* Payment, WhatsApp & delivery terms */}
              <div className="space-y-2 border-t border-black/8 pt-5 text-xs text-neutral-600">
                <div className="flex items-center justify-between gap-4">
                  <span>Commandes WhatsApp</span>
                  <a
                    href={
                      activeOrderProduct.soldOut
                        ? `https://wa.me/${WHATSAPP_NUMBER_DIGITS}`
                        : buildQuickWhatsAppUrl(selectedVariant, qty)
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-semibold tabular-nums text-[#0f0f11] underline underline-offset-4 hover:text-[#15803d]"
                  >
                    {WHATSAPP_NUMBER_DISPLAY}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Modes de paiement acceptés</span>
                  <span className="font-medium text-[#0f0f11]">
                    Paiement à la livraison · Wave · Orange Money
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Livraison standard</span>
                  <span className="font-mono tabular-nums text-[#0f0f11]">
                    1 500 FCFA (Offerte dès 2 bonnets)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
