import { Facebook, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { formatPhoneDisplay, toTelHref } from '../utils/formatters';
import { handleSpaNavClick } from '../utils/seo';
import { SafeImage } from './SafeImage';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useStore();
  const displayPhone = formatPhoneDisplay(settings.phoneNumber);
  const telHref = toTelHref(settings.phoneNumber);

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
              <a
                href="/shop"
                onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                সব পার্টস (Shop)
              </a>
            </li>
            <li>
              <a
                href="/categories"
                onClick={(e) => handleSpaNavClick(e, '/categories', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                ক্যাটাগরি সমূহ
              </a>
            </li>
            <li>
              <a
                href="/brands"
                onClick={(e) => handleSpaNavClick(e, '/brands', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                বাইক ব্র্যান্ড ও মডেল ফাইন্ডার
              </a>
            </li>
            <li>
              <a
                href="/wholesale"
                onClick={(e) => handleSpaNavClick(e, '/wholesale', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                পাইকারি অর্ডার (Wholesale)
              </a>
            </li>
            <li>
              <a
                href="/track-order"
                onClick={(e) => handleSpaNavClick(e, '/track-order', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                অর্ডার ট্র্যাক করুন
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">নীতিমালা ও তথ্য</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>
              <a
                href="/about"
                onClick={(e) => handleSpaNavClick(e, '/about', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                আমাদের সম্পর্কে (About Us)
              </a>
            </li>
            <li>
              <a
                href="/contact"
                onClick={(e) => handleSpaNavClick(e, '/contact', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                যোগাযোগ ও ঠিকানা (Contact)
              </a>
            </li>
            <li>
              <a
                href="/delivery-return"
                onClick={(e) => handleSpaNavClick(e, '/delivery-return', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                ডেলিভারি ও রিটার্ন নীতিমালা
              </a>
            </li>
            <li>
              <a
                href="/faq"
                onClick={(e) => handleSpaNavClick(e, '/faq', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                সাধারণ জিজ্ঞাসা (FAQ)
              </a>
            </li>
            <li>
              <a
                href="/privacy"
                onClick={(e) => handleSpaNavClick(e, '/privacy', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                প্রাইভেসি পলিসি
              </a>
            </li>
            <li>
              <a
                href="/terms"
                onClick={(e) => handleSpaNavClick(e, '/terms', onNavigate)}
                className="hover:text-[#FDE68A] transition-colors inline-block"
              >
                শর্তাবলী (Terms)
              </a>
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
            <a href={telHref} className="font-mono-num hover:text-white">
              {displayPhone}
            </a>
          </div>
          {settings.contactEmail && (
            <div className="flex items-center gap-2.5 text-slate-400">
              <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-white break-all"
              >
                {settings.contactEmail}
              </a>
            </div>
          )}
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
        </div>
      </div>

      <div className="border-t border-slate-900 pt-5 pb-20 sm:pb-6 px-4 sm:px-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} JS Moto Deco · Khulna, Bangladesh · Cash on Delivery All Over Bangladesh
      </div>
    </footer>
  );
}
