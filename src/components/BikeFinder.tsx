import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface BikeFinderProps {
  onNavigate: (path: string) => void;
}

export function BikeFinder({ onNavigate }: BikeFinderProps) {
  const { brands } = useStore();
  const activeBrands = useMemo(
    () => brands.filter((b) => b.active && b.slug !== 'universal'),
    [brands]
  );

  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');

  const availableModels = useMemo(() => {
    const brandObj = activeBrands.find((b) => b.slug === selectedBrand);
    return brandObj ? brandObj.models : [];
  }, [activeBrands, selectedBrand]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedBrand) params.set('brand', selectedBrand);
    if (selectedModel) params.set('model', selectedModel);
    onNavigate(`/shop?${params.toString()}`);
  };

  return (
    <section className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-1">
          <h2 className="text-lg sm:text-xl font-bold text-white">
            আমার বাইকের পার্টস খুঁজুন
          </h2>
          <p className="text-sm text-slate-400">
            আপনার মোটরসাইকেলের ব্র্যান্ড ও মডেল সিলেক্ট করে ম্যাচিং পার্টস দেখুন
          </p>
        </div>

        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto lg:min-w-[620px]">
          <select
            value={selectedBrand}
            onChange={(e) => {
              setSelectedBrand(e.target.value);
              setSelectedModel('');
            }}
            aria-label="বাইকের ব্র্যান্ড"
            className="h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="">সব ব্র্যান্ড (Yamaha, Bajaj...)</option>
            {activeBrands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={!selectedBrand}
            aria-label="বাইকের মডেল"
            className="h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-[#D4AF37] disabled:opacity-50"
          >
            <option value="">{selectedBrand ? 'সব মডেল' : 'আগে ব্র্যান্ড বেছে নিন'}</option>
            {availableModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="h-11 px-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>পার্টস খুঁজুন</span>
          </button>
        </form>
      </div>
    </section>
  );
}
