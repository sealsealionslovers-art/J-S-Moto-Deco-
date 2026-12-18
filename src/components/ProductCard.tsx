import { ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { formatTaka } from '../utils/formatters';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  onNavigate: (path: string) => void;
}

export function ProductCard({ product, onNavigate }: ProductCardProps) {
  const { addToCart, categories, brands } = useStore();
  const category = categories.find((c) => c.slug === product.categorySlug);
  const brand = brands.find((b) => b.slug === product.brandSlug);
  const hasDiscount = product.oldPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;
  const outOfStock = product.stock <= 0;

  return (
    <article className="group bg-[#0E1525] border border-slate-800/90 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/40">
      <button
        type="button"
        onClick={() => onNavigate(`/product/${product.slug}`)}
        className="relative aspect-[4/3] w-full bg-[#090D16] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
      >
        <SafeImage
          src={product.images[0]}
          alt={`${product.nameBn} - ${product.nameEn}`}
          fallbackTitle={product.nameEn}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {outOfStock ? (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-rose-950/90 text-rose-200 text-xs font-medium rounded">
            স্টক শেষ
          </span>
        ) : hasDiscount ? (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-[#D4AF37] text-[#070B14] text-xs font-bold font-mono-num rounded">
            -{discountPct}%
          </span>
        ) : null}
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 truncate">
            <span>{category?.nameBn || product.categorySlug}</span>
            <span aria-hidden="true">·</span>
            <span>{brand?.name || 'Universal'}</span>
            {product.isSample && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">নমুনা</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(`/product/${product.slug}`)}
            className="text-left block w-full"
          >
            <h3 className="text-base font-semibold text-slate-100 group-hover:text-[#FDE68A] transition-colors line-clamp-1">
              {product.nameBn}
            </h3>
            <p className="text-xs text-slate-400 line-clamp-1">{product.nameEn}</p>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-800/70 flex items-center justify-between gap-2">
          <div>
            <div className="text-lg font-bold text-[#FDE68A] font-mono-num">
              {formatTaka(product.price)}
            </div>
            {hasDiscount && (
              <div className="text-xs text-slate-500 line-through font-mono-num">
                {formatTaka(product.oldPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, product.variants[0] || 'Standard', 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-slate-800 hover:bg-[#D4AF37] text-slate-100 hover:text-[#070B14]"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'স্টক নেই' : 'কার্টে নিন'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
