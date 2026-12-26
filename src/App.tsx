import { useEffect, useState } from 'react';
import {
  BRAND_LOGO_SRC,
  PRODUCT_VARIANTS,
  WHATSAPP_NUMBER_DIGITS,
  WHATSAPP_NUMBER_DISPLAY,
  type VariantId,
} from './data/products';
import {
  addDuoToBag,
  addVariantToBag,
  calculateCartTotals,
  loadBagFromStorage,
  loadLastOrderFromStorage,
  removeBagItem,
  saveBagToStorage,
  saveLastOrderToStorage,
  updateBagItemQty,
  type CartItem,
  type ConfirmedOrder,
} from './utils/cart';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { SpecsOrderSection } from './components/SpecsOrderSection';
import { CartDrawer } from './components/CartDrawer';

export default function App() {
  const [selectedVariant, setSelectedVariant] =
    useState<VariantId>('classic-v');
  const [bag, setBag] = useState<CartItem[]>(() => loadBagFromStorage());
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(() =>
    loadLastOrderFromStorage()
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    saveBagToStorage(bag);
  }, [bag]);

  const totals = calculateCartTotals(bag);

  const handleAddToBag = (variantId: VariantId, qty = 1) => {
    if (PRODUCT_VARIANTS[variantId].soldOut) return;
    setSelectedVariant(variantId);
    setBag((prev) => addVariantToBag(prev, variantId, qty));
    setDrawerOpen(true);
  };

  const handleAddDuo = () => {
    if (
      PRODUCT_VARIANTS['classic-v'].soldOut ||
      PRODUCT_VARIANTS['graffiti-edition'].soldOut
    ) {
      return;
    }
    setBag((prev) => addDuoToBag(prev));
    setDrawerOpen(true);
  };

  const handleUpdateQty = (variantId: VariantId, delta: number) => {
    if (delta > 0 && PRODUCT_VARIANTS[variantId].soldOut) return;
    setBag((prev) => updateBagItemQty(prev, variantId, delta));
  };

  const handleRemoveItem = (variantId: VariantId) => {
    setBag((prev) => removeBagItem(prev, variantId));
  };

  const handleOrderConfirmed = (order: ConfirmedOrder) => {
    setLastOrder(order);
    saveLastOrderToStorage(order);
    setBag([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-[#0f0f11]">
      <Header
        bagCount={totals.totalQty}
        onOpenBag={() => setDrawerOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          selectedVariant={selectedVariant}
          onSelectVariant={setSelectedVariant}
          onQuickAdd={(id) => handleAddToBag(id, 1)}
        />

        <CollectionSection
          selectedVariant={selectedVariant}
          onSelectVariant={setSelectedVariant}
          onQuickAdd={(id) => handleAddToBag(id, 1)}
        />

        <SpecsOrderSection
          selectedVariant={selectedVariant}
          onSelectVariant={setSelectedVariant}
          onAddToBag={handleAddToBag}
          onAddDuo={handleAddDuo}
        />
      </main>

      <footer className="border-t border-white/10 bg-[#000000] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-center justify-between gap-5 px-5 sm:px-8 text-xs text-neutral-400">
          <a href="#hero" aria-label="DOUNDOUU — Retour en haut" className="shrink-0">
            <img
              src={BRAND_LOGO_SRC}
              alt="DOUNDOUU"
              referrerPolicy="no-referrer"
              className="h-11 sm:h-12 w-auto object-contain select-none"
            />
          </a>
          <span className="text-center">
            Bonnets Streetwear · 5 000 FCFA · WhatsApp :{' '}
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER_DIGITS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono font-semibold text-white underline underline-offset-4 hover:text-[#4ade80]"
            >
              {WHATSAPP_NUMBER_DISPLAY}
            </a>
          </span>
          <span className="shrink-0">© 2026 DOUNDOUU</span>
        </div>
      </footer>

      <CartDrawer
        open={drawerOpen}
        bag={bag}
        lastOrder={lastOrder}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderConfirmed={handleOrderConfirmed}
      />
    </div>
  );
}
