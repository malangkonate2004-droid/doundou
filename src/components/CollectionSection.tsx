import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import {
  PRODUCT_VARIANTS,
  VARIANT_LIST,
  type VariantId,
} from '../data/products';
import { formatFCFA } from '../utils/cart';
import { ProductPhoto } from './ProductPhoto';

interface CollectionSectionProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onQuickAdd: (id: VariantId) => void;
}

export function CollectionSection({
  selectedVariant,
  onSelectVariant,
  onQuickAdd,
}: CollectionSectionProps) {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [animateSplit, setAnimateSplit] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const classic = PRODUCT_VARIANTS['classic-v'];
  const graffiti = PRODUCT_VARIANTS['graffiti-edition'];

  const setSplit = (pct: number, animate: boolean) => {
    setAnimateSplit(animate);
    setSplitPct(Math.max(0, Math.min(100, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    setSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section
      id="collection"
      className="border-b border-black/8 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-20">
        {/* Part 1: Featured 2-Variant Product Grid */}
        <div className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-neutral-500">
                01. Collection permanente
              </p>
              <h2 className="text-[clamp(1.85rem,3vw,2.75rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#0f0f11] [text-wrap:balance]">
                Les deux éditions DOUNDOUU
              </h2>
            </div>
            <p className="max-w-[40ch] text-sm leading-relaxed text-neutral-600">
              Même exigence de maille noire, deux expressions distinctes. Chaque
              bonnet est proposé au prix unique de 5 000 FCFA.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {VARIANT_LIST.map((variant, index) => {
              const isSelected = variant.id === selectedVariant;
              return (
                <article
                  key={variant.id}
                  className={`group flex flex-col rounded-2xl border transition-all duration-200 bg-white overflow-hidden ${
                    isSelected
                      ? 'border-[#0f0f11]'
                      : 'border-black/10 hover:border-black/25'
                  }`}
                >
                  <div className="relative bg-[#f0f0f0] p-6 sm:p-8">
                    {variant.soldOut ? (
                      <span className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center rounded-md bg-[#0f0f11] px-2.5 py-1 text-[11px] font-semibold leading-none tracking-[0.06em] text-white">
                        SOLD OUT
                      </span>
                    ) : null}
                    <ProductPhoto
                      variant={variant}
                      className="w-full aspect-[1277/1232] max-h-[380px] mx-auto"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
                        <div className="flex items-center gap-1.5">
                          <span>0{index + 1}</span>
                          <span aria-hidden="true">·</span>
                          <span>{variant.silhouette}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0f0f11] font-medium">
                            {variant.availability}
                          </span>
                        </div>
                        <span className="font-mono tabular-nums">
                          {variant.sku}
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-xl font-bold tracking-tight text-[#0f0f11]">
                          {variant.shortName}
                        </h3>
                        <span className="font-mono text-base font-bold tabular-nums text-[#0f0f11] whitespace-nowrap">
                          {formatFCFA(variant.price)}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-neutral-600">
                        {variant.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-black/8">
                      <button
                        type="button"
                        disabled={variant.soldOut}
                        onClick={() => {
                          if (variant.soldOut) return;
                          onQuickAdd(variant.id);
                        }}
                        className={`flex-1 min-h-11 rounded-lg bg-[#0f0f11] px-4 py-2.5 text-sm font-medium text-white transition-all duration-150 whitespace-nowrap ${
                          variant.soldOut
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-neutral-800 active:scale-[0.98] cursor-pointer'
                        }`}
                      >
                        {variant.soldOut
                          ? 'Sold out'
                          : `Ajouter — ${formatFCFA(variant.price)}`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectVariant(variant.id);
                          const orderEl = document.getElementById('commander');
                          orderEl?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="min-h-11 rounded-lg border border-black/15 px-4 py-2.5 text-sm font-medium text-[#0f0f11] hover:bg-neutral-100 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Configurer
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Part 2: Interactive Face-to-Face Comparison Slider */}
        <div
          id="comparer"
          className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 border-t border-black/8 pt-16"
        >
          <div className="lg:col-span-7">
            <div
              data-testid="comparison-slider"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative mx-auto w-full max-w-[600px] aspect-[1277/1232] rounded-2xl border border-black/10 bg-[#f0f0f0] overflow-hidden select-none touch-pan-y cursor-ew-resize"
            >
              {/* Base layer: Graffiti Edition (right side) */}
              <div className="absolute inset-0 bg-[#f0f0f0] p-4 sm:p-6">
                <img
                  src={graffiti.imageSrc}
                  alt={graffiti.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain pointer-events-none"
                />
              </div>

              {/* Clipped top layer: Classic V (left side) */}
              <div
                className="absolute inset-0 bg-[#f0f0f0] p-4 sm:p-6"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: animateSplit
                    ? 'clip-path 320ms cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
                }}
              >
                <img
                  src={classic.imageSrc}
                  alt={classic.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain mix-blend-multiply pointer-events-none"
                />
              </div>

              {/* Subtle corner labels inside comparison stage */}
              <div className="pointer-events-none absolute top-4 left-4 text-xs font-semibold text-[#0f0f11] bg-white/85 backdrop-blur-xs px-2.5 py-1 rounded-md">
                Classic V
              </div>
              <div className="pointer-events-none absolute top-4 right-4 text-xs font-semibold text-[#a61e80] bg-white/85 backdrop-blur-xs px-2.5 py-1 rounded-md">
                Graffiti Edition
              </div>

              {/* Draggable Handle */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Curseur de comparaison entre Classic V et Graffiti Edition"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setSplit(splitPct - 10, true);
                  if (e.key === 'ArrowRight') setSplit(splitPct + 10, true);
                }}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: animateSplit
                    ? 'left 320ms cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
                }}
                className="absolute top-0 bottom-0 -translate-x-1/2 w-11 flex items-center justify-center z-10"
              >
                <div className="absolute top-0 bottom-0 w-0.5 bg-[#0f0f11]/75" />
                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#0f0f11] text-white shadow-md">
                  <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-medium text-neutral-500">
                02. Comparateur visuel
              </p>
              <h2 className="text-[clamp(1.75rem,2.8vw,2.5rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#0f0f11] [text-wrap:balance]">
                Revers classique ou coupe Y2K.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-neutral-600 pt-1">
                Glissez le curseur pour comparer directement la silhouette à
                revers du Classic V et la ligne plus courte et graphique de la
                Graffiti Edition.
              </p>
            </div>

            {/* Quick Snap Buttons */}
            <div
              role="group"
              aria-label="Position rapide du comparateur"
              className="inline-flex items-center gap-1 rounded-xl bg-neutral-100 p-1 border border-black/8"
            >
              <button
                type="button"
                onClick={() => setSplit(100, true)}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  splitPct >= 95
                    ? 'bg-[#0f0f11] text-white'
                    : 'text-neutral-700 hover:text-[#0f0f11]'
                }`}
              >
                Classic V
              </button>
              <button
                type="button"
                onClick={() => setSplit(50, true)}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  splitPct > 5 && splitPct < 95
                    ? 'bg-[#0f0f11] text-white'
                    : 'text-neutral-700 hover:text-[#0f0f11]'
                }`}
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => setSplit(0, true)}
                className={`min-h-10 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  splitPct <= 5
                    ? 'bg-[#a61e80] text-white'
                    : 'text-neutral-700 hover:text-[#0f0f11]'
                }`}
              >
                Graffiti Edition
              </button>
            </div>

            {/* Clean Comparison Summary Table */}
            <div className="border-y border-black/8">
              <div className="grid grid-cols-3 gap-3 py-2.5 text-xs font-semibold text-neutral-500 border-b border-black/8">
                <span>Critère</span>
                <span className="text-[#0f0f11]">Classic V</span>
                <span className="text-[#a61e80]">Graffiti Edition</span>
              </div>
              <dl className="divide-y divide-black/8 text-sm">
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-neutral-500">Coupe</dt>
                  <dd className="font-medium text-[#0f0f11]">À revers</dd>
                  <dd className="font-medium text-[#0f0f11]">Ajustée courte</dd>
                </div>
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-neutral-500">Marquage</dt>
                  <dd className="font-medium text-[#0f0f11]">Logo V blanc</dd>
                  <dd className="font-medium text-[#a61e80]">Y2K rose-violet</dd>
                </div>
                <div className="grid grid-cols-3 gap-3 py-3">
                  <dt className="text-neutral-500">Prix</dt>
                  <dd className="font-mono font-bold tabular-nums text-[#0f0f11]">
                    5 000 FCFA
                  </dd>
                  <dd className="font-mono font-bold tabular-nums text-[#0f0f11]">
                    5 000 FCFA
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
