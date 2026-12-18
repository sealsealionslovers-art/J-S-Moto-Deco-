import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { BRAND_ASSETS } from '../data/seedData';
import { useStore } from '../context/StoreContext';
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
    { path: '/categories', label: 'ক্যাটাগরি' },
    { path: '/wholesale', label: 'পাইকারি' },
    { path: '/track-order', label: 'ট্র্যাক অর্ডার' },
  ];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800/80 no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title */}
        <button
          onClick={() => handleNav('/')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg py-1"
        >
          <SafeImage
            src={BRAND_ASSETS.logo}
            alt="JS Moto Deco Logo"
            className="w-10 h-10 rounded-full object-contain p-0.5 border border-[#D4AF37]/70 bg-white shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0">
            JS Moto Deco
          </span>
        </button>

        {/* Zone 2: Concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          {navItems.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'text-[#FDE68A] border-[#D4AF37]'
                    : 'text-slate-300 border-transparent hover:text-white hover:border-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#D4AF37] text-[#070B14] font-semibold text-sm rounded-lg hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>কার্ট</span>
            <span className="font-mono-num">({cartCount})</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="মেনু"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800/60 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0B1120] px-4 py-4 space-y-1">
          {[
            ...navItems,
            { path: '/brands', label: 'ব্র্যান্ড ও বাইক ফাইন্ডার' },
            { path: '/about', label: 'আমাদের সম্পর্কে' },
            { path: '/contact', label: 'যোগাযোগ (খুলনা)' },
            { path: '/admin', label: 'অ্যাডমিন প্যানেল' },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => handleNav(item.path)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentPath === item.path
                  ? 'bg-[#D4AF37]/15 text-[#FDE68A]'
                  : 'text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
