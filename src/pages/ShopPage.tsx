import { useEffect, useMemo, useState } from 'react';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface ShopPageProps {
  queryString: string;
  onNavigate: (path: string) => void;
}

export function ShopPage({ queryString, onNavigate }: ShopPageProps) {
  const { products, categories, brands } = useStore();
  const params = useMemo(() => new URLSearchParams(queryString), [queryString]);

  const [searchTerm, setSearchTerm] = useState(params.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(params.get('category') || '');
  const [selectedBrand, setSelectedBrand] = useState(params.get('brand') || '');
  const [selectedModel, setSelectedModel] = useState(params.get('model') || '');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');

  useEffect(() => {
    setSelectedCategory(params.get('category') || '');
    setSelectedBrand(params.get('brand') || '');
    setSelectedModel(params.get('model') || '');
    if (params.get('q')) setSearchTerm(params.get('q') || '');
  }, [params]);

  const nonEmptyCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.active && products.some((p) => p.categorySlug === c.slug)
      ),
    [categories, products]
  );

  const brandModels = useMemo(() => {
    const b = brands.find((item) => item.slug === selectedBrand);
    return b ? b.models : [];
  }, [brands, selectedBrand]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : Infinity;

    const list = products.filter((p) => {
      if (selectedCategory && p.categorySlug !== selectedCategory) return false;
      if (selectedBrand && p.brandSlug !== selectedBrand && p.brandSlug !== 'universal') {
        const brandObj = brands.find((b) => b.slug === selectedBrand);
        const matchesModel =
          brandObj &&
          p.compatibleModels.some((m) =>
            brandObj.models.some((bm) => bm.toLowerCase() === m.toLowerCase())
          );
        if (!matchesModel) return false;
      }
      if (selectedModel) {
        const modelMatch = p.compatibleModels.some(
          (m) =>
            m.toLowerCase() === selectedModel.toLowerCase() ||
            m.toLowerCase() === 'universal fit'
        );
        if (!modelMatch) return false;
      }
      if (inStockOnly && p.stock <= 0) return false;
      if (p.price > maxP) return false;
      if (q) {
        const haystack = [
          p.nameBn,
          p.nameEn,
          p.sku,
          p.categorySlug,
          p.brandSlug,
          ...p.compatibleModels,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort((a, b) => b.salesCount - a.salesCount);
  }, [
    products,
    brands,
    searchTerm,
    selectedCategory,
    selectedBrand,
    selectedModel,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedModel('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('popular');
    onNavigate('/shop');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            সকল বাইক পার্টস ও অ্যাক্সেসরিজ
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            মোট <span className="font-mono-num text-[#FDE68A]">{filteredProducts.length} টি</span> প্রোডাক্ট পাওয়া গেছে
          </p>
        </div>
        {(searchTerm || selectedCategory || selectedBrand || selectedModel || maxPrice || inStockOnly) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-[#FDE68A] self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>সব ফিল্টার রিসেট করুন</span>
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="পার্টস, কোড বা বাইক নাম লিখুন (যেমন: Headlight, Pulsar)..."
              className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="ক্যাটাগরি ফিল্টার"
              className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">সব ক্যাটাগরি</option>
              {nonEmptyCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nameBn} ({c.nameEn})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setSelectedModel('');
              }}
              aria-label="ব্র্যান্ড ফিল্টার"
              className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="">সব ব্র্যান্ড</option>
              {brands.filter((b) => b.active).map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')}
              aria-label="সর্ট করুন"
              className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="popular">জনপ্রিয়তা অনুযায়ী</option>
              <option value="price-asc">কম দাম থেকে বেশি দাম</option>
              <option value="price-desc">বেশি দাম থেকে কম দাম</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
          {selectedBrand && brandModels.length > 0 && (
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-slate-100"
            >
              <option value="">সব {selectedBrand.toUpperCase()} মডেল</option>
              {brandModels.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-9 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-slate-100"
            >
              <option value="">সর্বোচ্চ দাম (যেকোনো)</option>
              <option value="500">৳ ৫০০ এর মধ্যে</option>
              <option value="1000">৳ ১,০০০ এর মধ্যে</option>
              <option value="2000">৳ ২,০০০ এর মধ্যে</option>
              <option value="3500">৳ ৩,৫০০ এর মধ্যে</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-4 h-4 accent-[#D4AF37] rounded"
            />
            <span>শুধুমাত্র স্টকে থাকা প্রোডাক্ট</span>
          </label>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-12 text-center space-y-4">
          <p className="text-slate-300 text-base">
            আপনার ফিল্টার অনুযায়ী কোনো প্রোডাক্ট পাওয়া যায়নি।
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-sm hover:bg-[#E5C158] transition-colors"
          >
            সব প্রোডাক্ট দেখুন
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  );
}
