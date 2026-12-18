import { Clock, Facebook, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import { buildWhatsappUrl, formatTaka } from '../utils/formatters';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex items-center gap-4">
        <SafeImage
          src={BRAND_ASSETS.logo}
          alt="JS Moto Deco"
          className="w-16 h-16 rounded-full bg-white border-2 border-[#D4AF37] object-contain p-1"
        />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">আমাদের সম্পর্কে (About Us)</h1>
          <p className="text-sm text-[#D4AF37]">JS Moto Deco · খুলনা, বাংলাদেশ</p>
        </div>
      </div>

      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-4 text-sm sm:text-base text-slate-300 leading-relaxed">
        <p>
          <strong>JS Moto Deco</strong> খুলনাভিত্তিক একটি বিশ্বস্ত মোটরসাইকেল স্পেয়ার পার্টস ও অ্যাক্সেসরিজ প্রতিষ্ঠান। আমরা সারা বাংলাদেশে খুচরা এবং পাইকারি উভয় মূল্যে সকল ধরনের বাইক পার্টস সরবরাহ করে থাকি।
        </p>
        <p>
          আমাদের সংগ্রহে রয়েছে Yamaha, Honda, Suzuki, Bajaj, TVS, Hero এবং KTM-সহ সব জনপ্রিয় বাইকের LED হেডলাইট, ফগ লাইট, হর্ন, ডিজিটাল মিটার, সুইচ, CNC মিরর, ব্রেক প্যাড, চেইন-স্প্রকেট ও রাইডিং হেলমেট।
        </p>
        <p>
          দোকানের ঠিকানা: <span className="text-white">{settings.shopAddressBn}</span> · খোলা থাকে: <span className="text-white">{settings.openingHoursBn}</span>
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">যোগাযোগ ও ঠিকানা</h1>
        <p className="text-sm text-slate-400 mt-1">খুলনা শোরুম ও সারাদেশে অনলাইন অর্ডার সাপোর্ট</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-400">দোকানের ঠিকানা</div>
              <div className="text-sm text-white mt-0.5">{settings.shopAddressBn}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-400">খোলার সময়</div>
              <div className="text-sm text-white mt-0.5">{settings.openingHoursBn}</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs text-slate-400">ফোন ও WhatsApp</div>
              <a
                href={`tel:${settings.phoneNumber}`}
                className="text-base font-mono-num font-bold text-[#FDE68A] hover:underline"
              >
                {settings.phoneNumber}
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={buildWhatsappUrl(settings.whatsappNumber, 'আসসালামু আলাইকুম JS Moto Deco!')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp মেসেজ</span>
            </a>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1877F2]/20 border border-[#1877F2]/50 text-white text-sm font-semibold"
            >
              <Facebook className="w-4 h-4 text-[#60A5FA]" />
              <span>Facebook পেজ</span>
            </a>
          </div>
        </div>

        <div className="bg-[#0C1322] border border-slate-800 rounded-xl overflow-hidden min-h-[280px]">
          <iframe
            title="Khulna Bangladesh Location Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=89.51%2C22.79%2C89.58%2C22.85&layer=mapnik"
            className="w-full h-full min-h-[280px] border-0 grayscale invert contrast-90 opacity-90"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}

export function DeliveryReturnPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">ডেলিভারি ও রিটার্ন নীতিমালা</h1>
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          <strong>১. ডেলিভারি চার্জ:</strong> খুলনা শহরের ভেতরে <span className="font-mono-num text-[#FDE68A]">{formatTaka(settings.deliveryInsideKhulna)}</span> এবং খুলনার বাইরে সারাদেশে <span className="font-mono-num text-[#FDE68A]">{formatTaka(settings.deliveryOutsideKhulna)}</span>।
        </p>
        <p>
          <strong>২. ডেলিভারি সময়:</strong> খুলনায় ২৪ ঘণ্টার মধ্যে এবং সারাদেশে ২–৩ কার্যদিবসের মধ্যে কুরিয়ার হোম ডেলিভারি।
        </p>
        <p>
          <strong>৩. রিটার্ন ও পরিবর্তন:</strong> ডেলিভারি ম্যানের সামনে প্রোডাক্ট চেক করে নেওয়ার অনুরোধ করা হচ্ছে। ভুল বা ক্ষতিগ্রস্ত পার্টস পেলে ৭ দিনের মধ্যে কোনো অতিরিক্ত চার্জ ছাড়াই পরিবর্তন করা যাবে।
        </p>
      </div>
    </div>
  );
}

export function FaqPage() {
  const faqs = [
    {
      q: 'অর্ডার করতে কি আগে টাকা দিতে হবে?',
      a: 'না, আপনি সম্পূর্ণ ক্যাশ অন ডেলিভারিতে প্রোডাক্ট হাতে পেয়ে টাকা পরিশোধ করতে পারবেন।',
    },
    {
      q: 'পাইকারি দামে কিভাবে পার্টস নেওয়া যাবে?',
      a: 'প্রতিটি প্রোডাক্ট পেজে "পাইকারি দামের জন্য WhatsApp করুন" বাটন রয়েছে অথবা পাইকারি পেজ থেকে তালিকা পাঠাতে পারেন।',
    },
    {
      q: 'আমি কি আমার অর্ডার ট্র্যাক করতে পারব?',
      a: 'হ্যাঁ, "ট্র্যাক অর্ডার" পেজে আপনার অর্ডার নম্বর (JSM-...) এবং মোবাইল নম্বর দিলে লাইভ স্ট্যাটাস দেখতে পারবেন।',
    },
  ];
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">সাধারণ জিজ্ঞাসা (FAQ)</h1>
      <div className="space-y-4">
        {faqs.map((item, idx) => (
          <div key={idx} className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-2">
            <h2 className="text-base font-semibold text-[#FDE68A]">{item.q}</h2>
            <p className="text-sm text-slate-300">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">প্রাইভেসি পলিসি (Privacy Policy)</h1>
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          JS Moto Deco ক্রেতাদের ব্যক্তিগত তথ্য (নাম, মোবাইল নম্বর ও ডেলিভারি ঠিকানা) শুধুমাত্র অর্ডার প্রসেসিং এবং কুরিয়ার ডেলিভারির কাজে ব্যবহার করে।
        </p>
        <p>
          আপনার কোনো ব্যক্তিগত তথ্য তৃতীয় পক্ষের সাথে বিক্রি বা শেয়ার করা হয় না। ডেটাবেস থেকে আপনার অর্ডার তথ্য নিরাপদ অ্যাক্সেস কন্ট্রোলের মাধ্যমে সুরক্ষিত রাখা হয়।
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">ব্যবহারের শর্তাবলী (Terms & Conditions)</h1>
      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          সঠিক মোবাইল নম্বর ও ডেলিভারি ঠিকানা দিয়ে অর্ডার কনফার্ম করার পর কুরিয়ারে পণ্য পাঠানো হয়। অকারণে পার্সেল গ্রহণ না করলে ভবিষ্যতে ক্যাশ অন ডেলিভারি সুবিধা সীমিত হতে পারে।
        </p>
        <p>
          স্টক ও বাজারদর অনুযায়ী প্রোডাক্টের মূল্য পরিবর্তন হতে পারে; তবে অর্ডার কনফার্ম করার সময় যে দাম দেখানো হবে সেটাই চূড়ান্ত।
        </p>
      </div>
    </div>
  );
}
