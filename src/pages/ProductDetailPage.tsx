import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatTaka } from '../utils/formatters';
import { handleSpaNavClick, updatePageSeo } from '../utils/seo';

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onSetWhatsappContext: (msg: string | undefined) => void;
}

export function ProductDetailPage({
  slug,
  onNavigate,
  onSetWhatsappContext,
}: ProductDetailPageProps) {
  const { products, categories, brands, settings, addToCart } = useStore();
  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  const category = product
    ? categories.find((c) => c.slug === product.categorySlug)
    : undefined;
  const brand = product
    ? brands.find((b) => b.slug === product.brandSlug)
    : undefined;

  useEffect(() => {
    setActiveImageIdx(0);
    setQty(1);
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      const productPath = `/product/${product.slug}`;
      updatePageSeo({
        title: `${product.nameEn} (${product.nameBn}) – JS Moto Deco`,
        description: `${product.nameBn} (${product.nameEn}) — দাম ${formatTaka(product.price)}। ${product.descriptionBn.slice(0, 140)} খুলনা ও সারাদেশে ক্যাশ অন ডেলিভারি।`,
        path: productPath,
        image: product.images[0],
        type: 'product',
        productSchema: {
          name: `${product.nameEn} – ${product.nameBn}`,
          sku: product.sku,
          description: product.descriptionBn,
          image: product.images[0],
          price: product.price,
          inStock: product.stock > 0,
          url: `https://jsmotodeco.vercel.app${productPath}`,
          brandName: brand?.name || 'JS Moto Deco',
        },
      });
      onSetWhatsappContext(
        `আসসালামু আলাইকুম JS Moto Deco! আমি "${product.nameBn} / ${product.nameEn}" (SKU: ${product.sku}, দাম: ${formatTaka(product.price)}) অর্ডার করতে চাই।`
      );
    } else {
      updatePageSeo({
        title: 'প্রোডাক্ট পাওয়া যায়নি – JS Moto Deco',
        description: 'অনুসন্ধানকৃত বাইক পার্টসটি পাওয়া যায়নি। JS Moto Deco-এর সব পার্টস ও অ্যাক্সেসরিজ দেখুন।',
        path: `/product/${slug}`,
      });
    }
    return () => onSetWhatsappContext(undefined);
  }, [product, brand?.name, slug, onSetWhatsappContext]);

  if (!product) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-white">প্রোডাক্টটি পাওয়া যায়নি</h1>
        <p className="text-sm text-slate-400">সম্ভবত লিংকটি পরিবর্তন হয়েছে বা প্রোডাক্টটি সরানো হয়েছে।</p>
        <a
          href="/shop"
          onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
          className="inline-block px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-sm"
        >
          সব পার্টস দেখুন
        </a>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const hasDiscount = product.oldPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .slice(0, 3);

  const whatsappDirectUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `আসসালামু আলাইকুম JS Moto Deco!\nআমি নিচের প্রোডাক্টটি অর্ডার করতে চাই:\n• নাম: ${product.nameBn} (${product.nameEn})\n• কোড/SKU: ${product.sku}\n• ভ্যারিয়েন্ট: ${selectedVariant}\n• পরিমাণ: ${qty} টি\n• দাম: ${formatTaka(product.price * qty)}`
  );

  const whatsappWholesaleUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `আসসালামু আলাইকুম JS Moto Deco!\nআমি "${product.nameBn} (${product.nameEn}, SKU: ${product.sku})" এর পাইকারি দাম (Wholesale Price) জানতে চাই।`
  );

  const handleOrderNow = () => {
    addToCart(product, selectedVariant, qty);
    onNavigate('/checkout');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
      <a
        href="/shop"
        onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-[#FDE68A] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>সব পার্টসে ফিরে যান</span>
      </a>

      {/* Main Contiguous PDP Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Gallery with Zoom */}
        <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] bg-[#0B1120] border border-slate-800 rounded-xl overflow-hidden group">
            <SafeImage
              src={product.images[activeImageIdx] || product.images[0]}
              alt={`${product.nameBn} - ${product.nameEn}`}
              fallbackTitle={product.nameEn}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="ছবি বড় করে দেখুন"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-black/70 hover:bg-black/90 text-xs text-white border border-slate-700 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4 text-[#D4AF37]" />
              <span>জুম করুন</span>
            </button>
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${
                    activeImageIdx === idx
                      ? 'border-[#D4AF37]'
                      : 'border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.nameEn} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2 border-b border-slate-800 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{category?.nameBn || product.categorySlug}</span>
              <span aria-hidden="true">·</span>
              <span>{brand?.name || 'Universal'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">SKU: {product.sku}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
              {product.nameBn}
            </h1>
            <p className="text-base text-slate-300 font-display">{product.nameEn}</p>
          </div>

          {/* Price & Stock */}
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#FDE68A] font-mono-num">
                {formatTaka(product.price)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-slate-500 line-through font-mono-num">
                    {formatTaka(product.oldPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#D4AF37] font-mono-num">
                    ({discountPct}% ছাড়)
                  </span>
                </>
              )}
            </div>

            <div className="text-sm font-medium">
              {outOfStock ? (
                <span className="text-rose-400">স্টক শেষ (Out of Stock)</span>
              ) : (
                <span className="text-emerald-400 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>স্টকে আছে ({product.stock} টি)</span>
                </span>
              )}
            </div>
          </div>

          {/* Wholesale Price (Hidden by default unless Admin enables showWholesalePrice) */}
          <div className="bg-[#0D1424] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {product.showWholesalePrice ? (
              <div>
                <div className="text-xs text-slate-400">পাইকারি মূল্য (Wholesale Price)</div>
                <div className="text-lg font-bold text-[#FDE68A] font-mono-num">
                  {formatTaka(product.wholesalePrice)} / পিস
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-300">
                দোকান বা গ্যারেজের জন্য পাইকারি দাম জানতে সরাসরি মেসেজ করুন
              </div>
            )}
            <a
              href={whatsappWholesaleUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#FDE68A] text-xs font-semibold whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>পাইকারি দামের জন্য WhatsApp করুন</span>
            </a>
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-sm font-medium text-slate-200">
                ভ্যারিয়েন্ট / সাইজ / কালার বেছে নিন:
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      selectedVariant === v
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37] text-[#FDE68A]'
                        : 'bg-[#0B1120] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Action Buttons */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-300">পরিমাণ:</span>
              <div className="inline-flex items-center border border-slate-700 rounded-lg bg-[#0B1120]">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="কমান"
                  className="w-11 h-11 inline-flex items-center justify-center text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-mono-num font-bold text-white">
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="বাড়ান"
                  className="w-11 h-11 inline-flex items-center justify-center text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={handleOrderNow}
                className="h-12 px-5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                অর্ডার করুন (Cash on Delivery)
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, selectedVariant, qty)}
                className="h-12 px-5 rounded-lg bg-[#11192C] hover:bg-[#1B253E] border border-slate-700 text-slate-100 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                <span>কার্টে যোগ করুন</span>
              </button>
            </div>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full h-12 px-5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp-এ সরাসরি অর্ডার করুন</span>
            </a>
          </div>

          {/* Compatible Bike Models & Description */}
          <div className="space-y-4 pt-3 border-t border-slate-800">
            <div>
              <h2 className="text-sm font-semibold text-white mb-1.5">
                যেসব বাইকে লাগবে (Compatible Bike Models):
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {product.compatibleModels.join(' · ')}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white mb-1.5">
                বিস্তারিত বিবরণ:
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {product.descriptionBn}
              </p>
            </div>

            <div className="flex items-start sm:items-center gap-2.5 text-xs text-slate-400 pt-1">
              <Truck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5 sm:mt-0" />
              <span>
                খুলনা শহরে ১–২ কার্যদিবসে ডেলিভারি {formatTaka(settings.deliveryInsideKhulna)} · সারাদেশে ২–৪ কার্যদিবসে {formatTaka(settings.deliveryOutsideKhulna)} (ক্যাশ অন ডেলিভারি)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-slate-800/80">
          <h2 className="text-xl font-bold text-white">একই ক্যাটাগরির আরও পার্টস</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Lightbox Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="বন্ধ করুন"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-slate-900 text-white inline-flex items-center justify-center border border-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
          <SafeImage
            src={product.images[activeImageIdx] || product.images[0]}
            alt={product.nameBn}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
          />
        </div>
      )}
    </div>
  );
}
