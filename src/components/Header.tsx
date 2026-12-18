import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/seedData';
import { useStore } from '../context/StoreContext';
import { handleSpaNavClick } from '../utils/seo';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Header({ currentPath, onNavigate }: HeaderProps) {
  const { cartCount, setIsCartOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'হোম' },
    { path: '/shop', label: 'সব পার্টস' },
    { path: '/wholesale', label: 'পাইকারি' },
    { path: '/track-order', label: 'ট্র্যাক অর্ডার' },
    { path: '/contact', label: 'যোগাযোগ' },
  ];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    setMobileMenuOpen(false);
    handleSpaNavClick(e, path, onNavigate);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800/80 no-print">
      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand Title */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="flex items-center gap-2.5 sm:gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg py-1 min-w-0"
        >
          <SafeImage
            src={BRAND_ASSETS.logo}
            alt="JS Moto Deco Logo"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-contain p-0.5 border border-[#D4AF37]/70 bg-white shrink-0"
          />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            JS Moto Deco
          </span>
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-slate-300">
          {navItems.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'text-[#FDE68A] border-[#D4AF37]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-slate-600'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[40px] bg-[#D4AF37] text-[#070B14] font-semibold text-xs sm:text-sm rounded-lg hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>কার্ট</span>
            <span className="font-mono-num">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="মেনু"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800/60 transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-slate-800 bg-[#0B1120] px-4 py-4 space-y-1">
          {[
            { path: '/', label: 'হোম' },
            { path: '/shop', label: 'সব পার্টস' },
            { path: '/categories', label: 'ক্যাটাগরি সমূহ' },
            { path: '/brands', label: 'ব্র্যান্ড ও বাইক ফাইন্ডার' },
            { path: '/wholesale', label: 'পাইকারি' },
            { path: '/track-order', label: 'ট্র্যাক অর্ডার' },
            { path: '/about', label: 'আমাদের সম্পর্কে' },
            { path: '/contact', label: 'যোগাযোগ (খুলনা)' },
          ].map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleNav(e, item.path)}
              className={`block w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentPath === item.path
                  ? 'bg-[#D4AF37]/15 text-[#FDE68A]'
                  : 'text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
