import { useState } from 'react';
import { BRAND_LOGO_SRC } from '../data/products';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
}

export function Header({ bagCount, onOpenBag }: HeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#fafafa]/90 backdrop-blur-md border-b border-black/8">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        <a
          href="#hero"
          aria-label="DOUNDOUU — Accueil"
          className="inline-flex items-center shrink-0 focus-visible:rounded-md"
        >
          {logoFailed ? (
            <span className="text-lg font-bold tracking-[0.14em] text-[#0f0f11] whitespace-nowrap">
              DOUNDOUU
            </span>
          ) : (
            <img
              src={BRAND_LOGO_SRC}
              alt="DOUNDOUU"
              referrerPolicy="no-referrer"
              onError={() => setLogoFailed(true)}
              className="h-11 sm:h-12 w-auto object-contain invert mix-blend-multiply select-none"
            />
          )}
        </a>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-600"
        >
          <a
            href="#collection"
            className="hover:text-[#0f0f11] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Collection
          </a>
          <a
            href="#comparer"
            className="hover:text-[#0f0f11] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Comparer
          </a>
          <a
            href="#specs"
            className="hover:text-[#0f0f11] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Fiche technique
          </a>
          <a
            href="#commander"
            className="hover:text-[#0f0f11] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Commander
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Ouvrir le panier (${bagCount} article${bagCount > 1 ? 's' : ''})`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0f0f11] px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Panier</span>
            <span
              data-testid="header-bag-count"
              className="font-mono text-xs tabular-nums text-white/85"
            >
              ({bagCount})
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
