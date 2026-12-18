import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { handleSpaNavClick } from '../utils/seo';

interface CategoriesPageProps {
  onNavigate: (path: string) => void;
}

export function CategoriesPage({ onNavigate }: CategoriesPageProps) {
  const { categories, products } = useStore();
  const activeCategories = categories
    .map((cat) => ({
      cat,
      count: products.filter((p) => p.categorySlug === cat.slug).length,
    }))
    .filter(({ cat, count }) => cat.active && count > 0);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          সকল বাইক পার্টস ক্যাটাগরি
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          পছন্দের ক্যাটাগরি সিলেক্ট করে পাইকারি ও খুচরা পার্টস দেখুন
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {activeCategories.map(({ cat, count }) => {
          const url = `/shop?category=${cat.slug}`;
          return (
            <a
              key={cat.slug}
              href={url}
              onClick={(e) => handleSpaNavClick(e, url, onNavigate)}
              className="p-5 rounded-xl bg-[#0C1322] border border-slate-800 hover:border-[#D4AF37]/50 text-left flex items-center justify-between gap-4 transition-colors group"
            >
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-white group-hover:text-[#FDE68A] transition-colors">
                  {cat.nameBn}
                </h2>
                <div className="text-xs text-slate-400">
                  {cat.nameEn} · <span className="font-mono-num">{count} টি</span> প্রোডাক্ট
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-[#D4AF37] shrink-0" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
