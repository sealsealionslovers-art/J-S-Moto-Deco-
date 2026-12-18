import { BikeFinder } from '../components/BikeFinder';
import { useStore } from '../context/StoreContext';
import { handleSpaNavClick } from '../utils/seo';

interface BrandsPageProps {
  onNavigate: (path: string) => void;
}

export function BrandsPage({ onNavigate }: BrandsPageProps) {
  const { brands } = useStore();
  const activeBrands = brands.filter((b) => b.active && b.slug !== 'universal');

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          ব্র্যান্ড ও বাইক মডেল অনুযায়ী পার্টস
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Yamaha, Honda, Suzuki, Bajaj, TVS, Hero ও KTM বাইকের পার্টস খুঁজে নিন
        </p>
      </div>

      <BikeFinder onNavigate={onNavigate} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeBrands.map((brand) => {
          const brandUrl = `/shop?brand=${brand.slug}`;
          return (
            <div
              key={brand.slug}
              className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="font-display text-xl font-bold text-white">{brand.name}</h2>
                <a
                  href={brandUrl}
                  onClick={(e) => handleSpaNavClick(e, brandUrl, onNavigate)}
                  className="text-xs font-semibold text-[#FDE68A] hover:underline"
                >
                  সব {brand.name} পার্টস →
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {brand.models.map((model) => {
                  const modelUrl = `/shop?brand=${brand.slug}&model=${encodeURIComponent(model)}`;
                  return (
                    <a
                      key={model}
                      href={modelUrl}
                      onClick={(e) => handleSpaNavClick(e, modelUrl, onNavigate)}
                      className="px-3 py-1.5 rounded-lg bg-[#070B14] border border-slate-800 hover:border-[#D4AF37]/50 text-xs text-slate-200 hover:text-[#FDE68A] transition-colors"
                    >
                      {model}
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
