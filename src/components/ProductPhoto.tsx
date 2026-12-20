import { useState } from 'react';
import type { ProductVariant } from '../data/products';

interface ProductPhotoProps {
  variant: ProductVariant;
  zoomed?: boolean;
  className?: string;
  imgClassName?: string;
  loading?: 'eager' | 'lazy';
}

export function ProductPhoto({
  variant,
  zoomed = false,
  className = '',
  imgClassName = '',
  loading = 'eager',
}: ProductPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#f0f0f0] text-center p-8 ${className}`}
      >
        <span className="text-sm font-semibold tracking-tight text-[#0f0f11]">
          {variant.name}
        </span>
        <span className="mt-1 text-xs text-neutral-600">{variant.tagline}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#f0f0f0] flex items-center justify-center ${className}`}
    >
      <img
        src={variant.imageSrc}
        alt={variant.imageAlt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={zoomed ? { transformOrigin: variant.detailOrigin } : undefined}
        className={`w-full h-full object-contain select-none transition-transform duration-300 ease-out ${
          variant.useMultiplyOnStudio ? 'mix-blend-multiply' : ''
        } ${zoomed ? variant.detailScale : 'scale-100'} ${imgClassName}`}
      />
    </div>
  );
}
