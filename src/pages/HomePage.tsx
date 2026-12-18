import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Facebook,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { BikeFinder } from '../components/BikeFinder';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { buildWhatsappUrl, formatTaka } from '../utils/formatters';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { products, categories, brands, settings, reviews, isCatalogSeeded } = useStore();
  const [activeHomeCategory, setActiveHomeCategory] = useState<string>('all');

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  const activeBrands = useMemo(
    () => brands.filter((b) => b.active && b.slug !== 'universal'),
    [brands]
  );

  const showcasedProducts = useMemo(() => {
    if (activeHomeCategory === 'all') {
      return products.slice(0, 9);
    }
    return products.filter((p) => p.categorySlug === activeHomeCategory);
  }, [products, activeHomeCategory]);

  return (
    <div className="space-y-14 pb-16">
      {/* 1. Storefront Hero with Official Logo & Sport Bike Visual */}
      <section className="relative bg-[#070B14] border-b border-slate-800/80 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="flex items-center gap-4">
              <SafeImage
                src={BRAND_ASSETS.logo}
                alt="JS Moto Deco Official Logo"
                className="w-20 h-20 rounded-full object-contain p-1 bg-white border-2 border-[#D4AF37] shrink-0 shadow-lg"
              />
              <div>
                <div className="text-xs font-semibold text-[#D4AF37]">
                  খুলনা · পাইকারি ও খুচরা বাইক পার্টস শপ
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-white">
                  JS Moto Deco
                </div>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white leading-[1.2] text-balance">
              {settings.heroBannerTitleBn}
            </h1>

            <p className="text-base text-slate-300 leading-relaxed max-w-xl">
              {settings.heroBannerSubtitleBn}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors cursor-pointer"
              >
                <span>সব পার্টস দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsappUrl(
                  settings.whatsappNumber,
                  'আসসালামু আলাইকুম JS Moto Deco! আমি বাইক পার্টস অর্ডার করতে চাই।'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[46px] rounded-lg bg-[#0F172A] hover:bg-[#1E293B] border border-slate-700 text-slate-100 font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#22C55E]" />
                <span>WhatsApp-এ অর্ডার ({settings.phoneNumber})</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 pt-1">
              <span>খুলনায় ডেলিভারি {formatTaka(settings.deliveryInsideKhulna)}</span>
              <span aria-hidden="true">·</span>
              <span>সারাদেশে {formatTaka(settings.deliveryOutsideKhulna)}</span>
              <span aria-hidden="true">·</span>
              <span>৬৪ জেলায় ক্যাশ অন ডেলিভারি</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-800 min-h-[280px] lg:min-h-[400px]">
            <SafeImage
              src={BRAND_ASSETS.hero}
              alt="JS Moto Deco Sport Motorcycle & Spare Parts"
              className="w-full h-full lg:h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/85 via-[#070B14]/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-slate-200">
              <span>অরিজিনাল পার্টস · CNC অ্যাক্সেসরিজ · হেলমেট ও গিয়ার</span>
              <button
                onClick={() => onNavigate('/wholesale')}
                className="text-[#FDE68A] font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                পাইকারি অফার দেখুন →
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        {!isCatalogSeeded && (
          <div className="bg-[#101829] border border-[#D4AF37]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <p className="text-slate-200">
              দোকানের ১২টি নমুনা প্রোডাক্ট প্রিভিউ চলছে। অ্যাডমিন প্যানেলে লগইন করে ১ ক্লিকে ডেটাবেসে সেভ করুন — এরপর যেকোনো প্রোডাক্ট Add/Delete করতে পারবেন।
            </p>
            <button
              onClick={() => onNavigate('/admin')}
              className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-xs whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              অ্যাডমিন প্যানেল খুলুন
            </button>
          </div>
        )}

        {/* 2. Browse by Motorcycle Brand (RJ AutoPartX Style Brand Grid + Bike Finder) */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                বাইক ব্র্যান্ড অনুযায়ী পার্টস খুঁজুন
              </h2>
              <p className="text-sm text-slate-400">
                আপনার মোটরসাইকেল ব্র্যান্ডে ক্লিক করুন
              </p>
            </div>
            <button
              onClick={() => onNavigate('/brands')}
              className="text-sm font-medium text-[#FDE68A] hover:underline whitespace-nowrap"
            >
              সব ব্র্যান্ড ও মডেল →
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
            {activeBrands.map((b) => (
              <button
                key={b.slug}
                onClick={() => onNavigate(`/shop?brand=${b.slug}`)}
                className="h-12 px-3 rounded-lg bg-[#0D1424] border border-slate-800 hover:border-[#D4AF37]/60 text-center font-display text-xs sm:text-sm font-semibold text-slate-100 hover:text-[#FDE68A] transition-colors cursor-pointer truncate"
              >
                {b.name}
              </button>
            ))}
          </div>

          <BikeFinder onNavigate={onNavigate} />
        </section>

        {/* 3. Interactive Category Tabs + All Product Photos Grid (RJ AutoPartX Style) */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">পার্টস ও অ্যাক্সেসরিজ কালেকশন</h2>
              <p className="text-sm text-slate-400">
                ক্যাটাগরি বেছে সরাসরি অর্ডার করুন বা কার্টে যোগ করুন
              </p>
            </div>
            <button
              onClick={() => onNavigate('/shop')}
              className="text-sm font-medium text-[#FDE68A] hover:underline whitespace-nowrap"
            >
              সব প্রোডাক্ট ({products.length}) →
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setActiveHomeCategory('all')}
              className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeHomeCategory === 'all'
                  ? 'bg-[#D4AF37] text-[#070B14]'
                  : 'bg-[#0C1322] border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              সব জনপ্রিয় ({products.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setActiveHomeCategory(cat.slug)}
                className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeHomeCategory === cat.slug
                    ? 'bg-[#D4AF37] text-[#070B14]'
                    : 'bg-[#0C1322] border border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {cat.nameBn}
              </button>
            ))}
          </div>

          {showcasedProducts.length === 0 ? (
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                এই ক্যাটাগরিতে এখনো প্রোডাক্ট যোগ করা হয়নি।
              </p>
              <button
                onClick={() => setActiveHomeCategory('all')}
                className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-xs"
              >
                সব প্রোডাক্ট দেখুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcasedProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} onNavigate={onNavigate} />
              ))}
            </div>
          )}
        </section>

        {/* 4. Wholesale Offer & Why Choose Us */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-[#0F172A] border border-[#D4AF37]/35 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#D4AF37]">
                ওয়ার্কশপ ও ডিলার অফার
              </div>
              <h2 className="text-2xl font-bold text-white">
                পাইকারি দামে বাইক পার্টস নিন
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                সারা বাংলাদেশের বাইক পার্টস দোকান ও সার্ভিস সেন্টারে আমরা বিশেষ পাইকারি রেটে মাল সরবরাহ করি। সর্বনিম্ন অর্ডার{' '}
                <span className="font-mono-num text-[#FDE68A] font-semibold">
                  {settings.wholesaleMinQty}টি
                </span>{' '}
                পণ্য অথবা{' '}
                <span className="font-mono-num text-[#FDE68A] font-semibold">
                  {formatTaka(settings.wholesaleMinAmount)}
                </span>।
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('/wholesale')}
                className="px-5 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors cursor-pointer"
              >
                পাইকারি তথ্য ও ফর্ম
              </button>
              <a
                href={buildWhatsappUrl(
                  settings.whatsappNumber,
                  'আসসালামু আলাইকুম JS Moto Deco! আমি পাইকারি রেটে পার্টস নিতে আগ্রহী।'
                )}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-3 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-100 text-sm font-medium transition-colors"
              >
                WhatsApp পাইকারি রেট
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#0D1424] border border-slate-800 rounded-xl p-5 space-y-2">
              <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />
              <h3 className="text-base font-semibold text-white">১০০% আসল ও যাচাইকৃত পার্টস</h3>
              <p className="text-sm text-slate-400">
                প্রতিটি লাইট, ইঞ্জিন ও ব্রেক পার্টস কোয়ালিটি চেক করে ডেলিভারি করা হয়।
              </p>
            </div>
            <div className="bg-[#0D1424] border border-slate-800 rounded-xl p-5 space-y-2">
              <PackageCheck className="w-6 h-6 text-[#D4AF37]" />
              <h3 className="text-base font-semibold text-white">পাইকারি ও খুচরা সুবিধা</h3>
              <p className="text-sm text-slate-400">
                নিজের বাইকের জন্য ১ পিস অথবা দোকানের জন্য কার্টন—উভয় ক্ষেত্রেই সেরা দাম।
              </p>
            </div>
            <div className="bg-[#0D1424] border border-slate-800 rounded-xl p-5 space-y-2">
              <Truck className="w-6 h-6 text-[#D4AF37]" />
              <h3 className="text-base font-semibold text-white">সারাদেশে ক্যাশ অন ডেলিভারি</h3>
              <p className="text-sm text-slate-400">
                খুলনাসহ ৬৪ জেলায় প্রোডাক্ট হাতে পেয়ে ডেলিভারি ম্যানের কাছে টাকা পরিশোধ করুন।
              </p>
            </div>
            <div className="bg-[#0D1424] border border-slate-800 rounded-xl p-5 space-y-2">
              <CheckCircle2 className="w-6 h-6 text-[#D4AF37]" />
              <h3 className="text-base font-semibold text-white">দ্রুত ডেলিভারি ও সাপোর্ট</h3>
              <p className="text-sm text-slate-400">
                খুলনায় ২৪ ঘণ্টায় এবং সারাদেশে ২–৩ কার্যদিবসে নিরাপদ কুরিয়ার ডেলিভারি।
              </p>
            </div>
          </div>
        </section>

        {/* 5. Customer Reviews & Facebook Community */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">ক্রেতাদের মতামত</h2>
              <p className="text-sm text-slate-400">
                সারা দেশের বাইকার ও মেকানিকদের অভিজ্ঞতা
              </p>
            </div>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1877F2]/15 border border-[#1877F2]/40 text-slate-100 hover:bg-[#1877F2]/25 text-sm font-medium transition-colors self-start"
            >
              <Facebook className="w-4 h-4 text-[#60A5FA]" />
              <span>আমাদের Facebook পেজ দেখুন</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-[#0D1424] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#D4AF37]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {rev.isSample && (
                      <span className="text-[11px] text-slate-500">
                        নমুনা রিভিউ (Sample)
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    “{rev.commentBn}”
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-800/80">
                  <div className="text-sm font-semibold text-white">{rev.authorName}</div>
                  <div className="text-xs text-slate-400">{rev.bikeModel}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
