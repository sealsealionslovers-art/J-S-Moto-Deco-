import { useState } from 'react';
import { Camera, Plus, Trash2, X } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { BRAND_ASSETS, STUDIO_GALLERY_PRESETS } from '../../data/seedData';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { Brand, Category, Product } from '../../types/store';
import { slugify } from '../../utils/formatters';
import { compressImageForWeb } from '../../utils/imageCompressor';
import { SafeImage } from '../SafeImage';

interface AdminProductModalProps {
  product: Product | null;
  categories: Category[];
  brands: Brand[];
  onClose: () => void;
  onSaved: () => Promise<void>;
  showToast: (msg: string) => void;
}

export function AdminProductModal({
  product,
  categories,
  brands,
  onClose,
  onSaved,
  showToast,
}: AdminProductModalProps) {
  const [nameBn, setNameBn] = useState(product?.nameBn || '');
  const [nameEn, setNameEn] = useState(product?.nameEn || '');
  const [slug, setSlug] = useState(product?.slug || '');
  const [sku, setSku] = useState(
    product?.sku || `JSM-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [categorySlug, setCategorySlug] = useState(
    product?.categorySlug || categories[0]?.slug || 'led-headlight'
  );
  const [brandSlug, setBrandSlug] = useState(product?.brandSlug || 'universal');
  const [compatibleModelsText, setCompatibleModelsText] = useState(
    product?.compatibleModels?.join(', ') || 'Universal Fit'
  );
  const [variantsText, setVariantsText] = useState(
    product?.variants?.join(', ') || 'Standard'
  );
  const [price, setPrice] = useState(String(product?.price ?? ''));
  const [oldPrice, setOldPrice] = useState(String(product?.oldPrice ?? 0));
  const [wholesalePrice, setWholesalePrice] = useState(
    String(product?.wholesalePrice ?? 0)
  );
  const [showWholesalePrice, setShowWholesalePrice] = useState(
    product?.showWholesalePrice ?? false
  );
  const [stock, setStock] = useState(String(product?.stock ?? 10));
  const [descriptionBn, setDescriptionBn] = useState(product?.descriptionBn || '');
  const [images, setImages] = useState<string[]>(
    product?.images?.length ? product.images : []
  );
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [bestSeller, setBestSeller] = useState(product?.bestSeller ?? false);
  const [isSample, setIsSample] = useState(product?.isSample ?? false);

  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setCompressing(true);
    setErrorMsg(null);
    try {
      const nextImages = [...images];
      for (let i = 0; i < files.length; i++) {
        if (nextImages.length >= 5) break;
        const result = await compressImageForWeb(files[i], 600, 140000);
        nextImages.push(result.dataUrl);
        showToast(`ছবি অটো-কম্প্রেস হয়েছে (${result.sizeKB} KB)`);
      }
      setImages(nextImages);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ছবি আপলোড ব্যর্থ হয়েছে।');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    if (images.length >= 5) {
      setErrorMsg('সর্বোচ্চ ৫টি ছবি যোগ করা যাবে।');
      return;
    }
    setImages((prev) => [...prev, url]);
    setImageUrlInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEn = nameEn.trim();
    const cleanBn = nameBn.trim();
    const finalSlug = slugify(slug || cleanEn) || `part-${Date.now()}`;
    const numPrice = Math.max(0, Number(price) || 0);
    const numOldPrice = Math.max(0, Number(oldPrice) || 0);
    const numWholesale = Math.max(0, Number(wholesalePrice) || 0);
    const intStock = Math.max(0, Math.floor(Number(stock) || 0));

    if (!cleanBn || !cleanEn) {
      setErrorMsg('বাংলা ও ইংরেজি উভয় নাম লিখুন।');
      return;
    }
    if (numPrice <= 0) {
      setErrorMsg('সঠিক বিক্রয়মূল্য (৳) লিখুন।');
      return;
    }

    const finalImages = images.length > 0 ? images.slice(0, 5) : [BRAND_ASSETS.ledHeadlight];
    const compatibleModels = compatibleModelsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 25);
    const variants = variantsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 15);

    setSaving(true);
    try {
      const docId = product?.id || `${finalSlug}-${Date.now().toString(36)}`;
      const now = serverTimestamp();

      await setDoc(doc(db, 'products', docId), {
        slug: finalSlug.slice(0, 120),
        sku: (sku.trim() || `JSM-${Date.now().toString().slice(-4)}`).slice(0, 40),
        nameBn: cleanBn.slice(0, 160),
        nameEn: cleanEn.slice(0, 160),
        categorySlug,
        brandSlug,
        compatibleModels,
        variants: variants.length > 0 ? variants : ['Standard'],
        price: numPrice,
        oldPrice: numOldPrice,
        wholesalePrice: numWholesale,
        showWholesalePrice,
        stock: intStock,
        descriptionBn: descriptionBn.trim().slice(0, 2500),
        images: finalImages,
        featured,
        bestSeller,
        isSample,
        salesCount: product?.salesCount ?? 0,
        createdAt: product?.createdAt || now,
        updatedAt: now,
      });

      await onSaved();
      showToast(product ? 'প্রোডাক্ট আপডেট হয়েছে!' : 'নতুন প্রোডাক্ট যোগ হয়েছে!');
      onClose();
    } catch (err) {
      console.error(err);
      try {
        handleFirestoreError(err, OperationType.WRITE, 'products');
      } catch {
        setErrorMsg('সেভ করতে সমস্যা হয়েছে। অনুগ্রহ করে তথ্য যাচাই করে আবার চেষ্টা করুন।');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#0C1322] border border-slate-700 rounded-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {product ? 'প্রোডাক্ট এডিট করুন' : 'নতুন প্রোডাক্ট যোগ করুন'}
          </h2>
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Phone Photo Upload & Auto-Compress */}
          <div className="bg-[#070B14] border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-white">প্রোডাক্টের ছবি (সর্বোচ্চ ৫টি)</div>
                <div className="text-xs text-slate-400">
                  ফোন থেকে ছবি তুললে বা আপলোড করলে অটো-কম্প্রেস হয়ে সেভ হবে
                </div>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-xs cursor-pointer hover:bg-[#E5C158]">
                <Camera className="w-4 h-4" />
                <span>{compressing ? 'কম্প্রেস হচ্ছে...' : 'ফোন থেকে ছবি তুলুন/নিন'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-2.5">
                {images.map((img, i) => (
                  <div key={i} className="relative w-20 h-16 rounded-lg overflow-hidden border border-slate-700">
                    <SafeImage src={img} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/80 text-rose-400 inline-flex items-center justify-center"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="অথবা ছবির লিংক দিন (ঐচ্ছিক)"
                className="flex-1 h-9 px-3 rounded-lg bg-[#0C1322] border border-slate-700 text-xs text-white"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="px-3 h-9 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>যোগ</span>
              </button>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] text-slate-400">দ্রুত স্টুডিও ছবি বেছে নিন:</div>
              <div className="flex flex-wrap gap-1.5">
                {STUDIO_GALLERY_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      if (images.length < 5 && !images.includes(preset.url)) {
                        setImages((prev) => [...prev, preset.url]);
                      }
                    }}
                    className="px-2 py-1 rounded bg-[#0C1322] border border-slate-800 hover:border-[#D4AF37]/60 text-[11px] text-slate-300"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">বাংলা নাম *</label>
              <input
                type="text"
                required
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder="যেমন: LED হেডলাইট"
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">English Name *</label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => {
                  setNameEn(e.target.value);
                  if (!product) setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. LED Headlight"
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">SEO URL Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                placeholder="led-headlight"
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">SKU / প্রোডাক্ট কোড *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs font-mono-num text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">বিক্রয়মূল্য (৳) *</label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">আগের দাম (৳)</label>
              <input
                type="number"
                min={0}
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">পাইকারি দাম (৳)</label>
              <input
                type="number"
                min={0}
                value={wholesalePrice}
                onChange={(e) => setWholesalePrice(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">স্টক সংখ্যা *</label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">ক্যাটাগরি</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.nameBn} ({c.nameEn})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">বাইক ব্র্যান্ড</label>
              <select
                value={brandSlug}
                onChange={(e) => setBrandSlug(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              >
                {brands.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-300">
              যেসব বাইকে লাগবে (কমা দিয়ে লিখুন)
            </label>
            <input
              type="text"
              value={compatibleModelsText}
              onChange={(e) => setCompatibleModelsText(e.target.value)}
              placeholder="R15 V3, Pulsar 150, Apache RTR 160 4V"
              className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-300">
              ভ্যারিয়েন্ট / কালার / সাইজ (কমা দিয়ে লিখুন)
            </label>
            <input
              type="text"
              value={variantsText}
              onChange={(e) => setVariantsText(e.target.value)}
              placeholder="Black, Gold, 6000K White"
              className="w-full h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs text-slate-300">বাংলা বিবরণ</label>
            <textarea
              rows={3}
              value={descriptionBn}
              onChange={(e) => setDescriptionBn(e.target.value)}
              placeholder="প্রোডাক্টের গুণগত মান, ওয়ারেন্টি ও ফিটিং তথ্য লিখুন..."
              className="w-full p-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
            <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showWholesalePrice}
                onChange={(e) => setShowWholesalePrice(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span>পাইকারি দাম দেখান</span>
            </label>
            <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span>Featured</span>
            </label>
            <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={bestSeller}
                onChange={(e) => setBestSeller(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span>Best Seller</span>
            </label>
            <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isSample}
                onChange={(e) => setIsSample(e.target.checked)}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span>Sample (নমুনা)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 h-11 rounded-lg border border-slate-700 text-slate-300 text-sm"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving || compressing}
              className="px-6 h-11 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm disabled:opacity-50"
            >
              {saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
