import { Facebook, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { SafeImage } from './SafeImage';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useStore();

  return (
    <footer className="bg-[#05080F] border-t border-slate-800/80 text-slate-300 no-print">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <SafeImage
              src={BRAND_ASSETS.logo}
              alt="JS Moto Deco"
              className="w-12 h-12 rounded-full object-contain p-0.5 bg-white border border-[#D4AF37]/70"
            />
            <div>
              <div className="font-display text-lg font-bold text-white">JS Moto Deco</div>
              <div className="text-xs text-[#D4AF37]">সকল ধরনের বাইক পার্টস ও অ্যাক্সেসরিজ</div>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            খুলনা থেকে সারাদেশে পাইকারি ও খুচরা মূল্যে অরিজিনাল মোটরসাইকেল পার্টস ও অ্যাক্সেসরিজ। ৬৪ জেলায় ক্যাশ অন ডেলিভারি।
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">দোকান ও ক্যাটালগ</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>
              <button onClick={() => onNavigate('/shop')} className="hover:text-[#FDE68A] transition-colors">
                সকল পার্টস (Shop)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/categories')} className="hover:text-[#FDE68A] transition-colors">
                ক্যাটাগরি সমূহ
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/brands')} className="hover:text-[#FDE68A] transition-colors">
                বাইক ব্র্যান্ড ও মডেল ফাইন্ডার
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/wholesale')} className="hover:text-[#FDE68A] transition-colors">
                পাইকারি অর্ডার (Wholesale)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/track-order')} className="hover:text-[#FDE68A] transition-colors">
                অর্ডার ট্র্যাক করুন
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">নীতিমালা ও তথ্য</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>
              <button onClick={() => onNavigate('/about')} className="hover:text-[#FDE68A] transition-colors">
                আমাদের সম্পর্কে (About Us)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/delivery-return')} className="hover:text-[#FDE68A] transition-colors">
                ডেলিভারি ও রিটার্ন নীতিমালা
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/faq')} className="hover:text-[#FDE68A] transition-colors">
                সাধারণ জিজ্ঞাসা (FAQ)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/privacy')} className="hover:text-[#FDE68A] transition-colors">
                প্রাইভেসি পলিসি
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('/terms')} className="hover:text-[#FDE68A] transition-colors">
                শর্তাবলী (Terms)
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h3 className="text-sm font-semibold text-white mb-4">যোগাযোগ — খুলনা</h3>
          <div className="flex items-start gap-2.5 text-slate-400">
            <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <span>{settings.shopAddressBn}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-400">
            <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <a href={`tel:${settings.phoneNumber}`} className="font-mono-num hover:text-white">
              {settings.phoneNumber}
            </a>
          </div>
          <div className="flex items-center gap-2.5 text-slate-400">
            <Facebook className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white underline-offset-2 hover:underline"
            >
              facebook.com/jsmotodeco
            </a>
          </div>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('/admin')}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#FDE68A] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>অ্যাডমিন প্যানেল লগইন</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-5 px-4 sm:px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} JS Moto Deco · Khulna, Bangladesh · Cash on Delivery All Over Bangladesh
      </div>
    </footer>
  );
}
