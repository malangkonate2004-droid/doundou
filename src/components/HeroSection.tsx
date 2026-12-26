import { useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import {
  PRODUCT_VARIANTS,
  VARIANT_LIST,
  type VariantId,
} from '../data/products';
import { formatFCFA } from '../utils/cart';
import { ProductPhoto } from './ProductPhoto';

interface HeroSectionProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onQuickAdd: (id: VariantId) => void;
}

export function HeroSection({
  selectedVariant,
  onSelectVariant,
  onQuickAdd,
}: HeroSectionProps) {
  const [viewMode, setViewMode] = useState<'full' | 'detail'>('full');
  const active = PRODUCT_VARIANTS[selectedVariant];

  return (
    <section
      id="hero"
      className="border-b border-black/8 bg-[#fafafa] py-8 sm:py-14 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-12">
          {/* Left editorial copy & variant controls */}
          <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col justify-between gap-7">
            <div className="space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-neutral-500">
                <span className="whitespace-nowrap">Bonnets Streetwear</span>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">2 éditions</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#0f0f11] whitespace-nowrap">
                  {formatFCFA(active.price)}
                </span>
              </div>

              <h1 className="text-[clamp(2.15rem,4.3vw,3.9rem)] font-bold tracking-[-0.035em] leading-[1.04] text-[#0f0f11] [text-wrap:balance]">
                Deux signatures. Une même allure.
              </h1>

              <p className="max-w-[52ch] text-sm sm:text-[17px] leading-[1.6] text-neutral-600">
                {active.description}
              </p>

              {/* Interactive Variant Switcher */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span>Édition sélectionnée</span>
                  <span className="font-mono tabular-nums text-[#0f0f11]">
                    {active.silhouette}
                  </span>
                </div>
                <div
                  role="tablist"
                  aria-label="Choisir la variante du bonnet DOUNDOUU"
                  className="grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-200/70 p-1.5"
                >
                  {VARIANT_LIST.map((variant) => {
                    const isSelected = variant.id === selectedVariant;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => onSelectVariant(variant.id)}
                        className={`flex min-h-11 items-center justify-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-white text-[#0f0f11] shadow-xs'
                            : 'text-neutral-600 hover:text-[#0f0f11]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                          style={{
                            background: variant.swatchSecondaryHex
                              ? `linear-gradient(135deg, ${variant.swatchHex} 50%, ${variant.swatchSecondaryHex} 50%)`
                              : variant.swatchHex,
                          }}
                        />
                        <span>{variant.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA + Secondary anchor */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  disabled={active.soldOut}
                  onClick={() => {
                    if (active.soldOut) return;
                    onQuickAdd(active.id);
                  }}
                  className={`inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0f0f11] px-6 py-3 text-sm font-medium text-white transition-all duration-150 whitespace-nowrap ${
                    active.soldOut
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-neutral-800 active:scale-[0.98] cursor-pointer'
                  }`}
                >
                  {active.soldOut
                    ? 'Sold out'
                    : `Ajouter au panier — ${formatFCFA(active.price)}`}
                </button>
                <a
                  href="#comparer"
                  className="inline-flex min-h-12 items-center gap-1.5 px-3 py-3 text-sm font-medium text-neutral-700 hover:text-[#0f0f11] transition-colors whitespace-nowrap"
                >
                  <span>Comparer les deux éditions</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Clean unboxed bottom reassurance strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-black/8 pt-6">
              <div>
                <div className="font-mono text-sm font-bold tabular-nums text-[#0f0f11]">
                  5 000 FCFA
                </div>
                <div className="mt-0.5 text-xs text-neutral-500">
                  Prix unique par bonnet
                </div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold tabular-nums text-[#0f0f11]">
                  Offerte dès 2
                </div>
                <div className="mt-0.5 text-xs text-neutral-500">
                  Livraison gratuite au duo
                </div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold tabular-nums text-[#0f0f11]">
                  WhatsApp
                </div>
                <div className="mt-0.5 text-xs text-neutral-500">
                  +221 77 394 38 37
                </div>
              </div>
            </div>
          </div>

          {/* Right studio pedestal stage (shown first on mobile for immediate product impact) */}
          <div className="order-1 lg:order-2 lg:col-span-6 flex flex-col">
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-black/8 bg-[#f0f0f0] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-4 text-xs text-neutral-600">
                <span className="font-medium text-[#0f0f11]">
                  {active.shortName}
                </span>
                <span className="font-mono tabular-nums text-neutral-500">
                  Réf. {active.sku}
                </span>
              </div>

              <div className="relative my-2 sm:my-4 flex flex-1 items-center justify-center">
                {active.soldOut ? (
                  <span className="pointer-events-none absolute top-1 left-0 z-10 inline-flex items-center rounded-md bg-[#0f0f11] px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.06em] text-white">
                    SOLD OUT
                  </span>
                ) : null}
                <ProductPhoto
                  variant={active}
                  zoomed={viewMode === 'detail'}
                  className="w-full max-w-[260px] sm:max-w-[380px] lg:max-w-[460px] aspect-[1277/1232] rounded-xl"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-4">
                <p className="text-xs text-neutral-600 max-w-[34ch]">
                  {viewMode === 'detail'
                    ? active.detailCaption
                    : active.tagline}
                </p>
                <div
                  role="group"
                  aria-label="Mode d'aperçu photo"
                  className="inline-flex items-center gap-1 rounded-lg bg-black/6 p-1 shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={viewMode === 'full'}
                    onClick={() => setViewMode('full')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'full'
                        ? 'bg-white text-[#0f0f11] shadow-xs'
                        : 'text-neutral-600 hover:text-[#0f0f11]'
                    }`}
                  >
                    Vue complète
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewMode === 'detail'}
                    onClick={() => setViewMode('detail')}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      viewMode === 'detail'
                        ? 'bg-white text-[#0f0f11] shadow-xs'
                        : 'text-neutral-600 hover:text-[#0f0f11]'
                    }`}
                  >
                    Détail logo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
