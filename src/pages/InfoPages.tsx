import {
  Clock,
  ExternalLink,
  Facebook,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';
import {
  buildWhatsappUrl,
  formatPhoneDisplay,
  formatTaka,
  toTelHref,
} from '../utils/formatters';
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
          <strong>JS Moto Deco</strong> খুলনাভিত্তিক একটি বিশ্বস্ত মোটরসাইকেল স্পেয়ার পার্টস ও অ্যাক্সেসরিজ প্রতিষ্ঠান। আমরা সারা বাংলাদেশে খুচরা এবং পাইকারি উভয় মূল্যে মানসম্মত বাইক পার্টস সরবরাহ করে থাকি।
        </p>
        <p>
          আমাদের সংগ্রহে রয়েছে Yamaha, Honda, Suzuki, Bajaj, TVS, Hero এবং KTM-সহ সব জনপ্রিয় বাইকের LED হেডলাইট, ফগ লাইট, হর্ন, ডিজিটাল মিটার, সুইচ, CNC মিরর, ব্রেক প্যাড, চেইন-স্প্রকেট ও রাইডিং হেলমেট।
        </p>
        <p>
          প্রতিটি অর্ডার প্যাকিংয়ের আগে কোয়ালিটি পরীক্ষা করা হয় এবং খুলনায় ১–২ কার্যদিবস ({formatTaka(settings.deliveryInsideKhulna)}) ও সারাদেশে ২–৪ কার্যদিবসের ({formatTaka(settings.deliveryOutsideKhulna)}) মধ্যে ক্যাশ অন ডেলিভারিতে পৌঁছে দেওয়া হয়।
        </p>
        <div className="pt-2 border-t border-slate-800/80 text-sm text-slate-300 space-y-1">
          <div>
            দোকানের ঠিকানা: <span className="text-white">{settings.shopAddressBn}</span>
          </div>
          <div>
            খোলা থাকে: <span className="text-white">{settings.openingHoursBn}</span>
          </div>
          <div>
            হটলাইন: <span className="font-mono-num text-[#FDE68A]">{formatPhoneDisplay(settings.phoneNumber)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings } = useStore();
  const displayPhone = formatPhoneDisplay(settings.phoneNumber);
  const telHref = toTelHref(settings.phoneNumber);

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
                href={telHref}
                className="text-base font-mono-num font-bold text-[#FDE68A] hover:underline"
              >
                {displayPhone}
              </a>
            </div>
          </div>

          {settings.contactEmail && (
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">ইমেইল</div>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-sm text-white hover:text-[#FDE68A] break-all"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={buildWhatsappUrl(settings.whatsappNumber, 'আসসালামু আলাইকুম JS Moto Deco!')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp মেসেজ</span>
            </a>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1877F2]/20 hover:bg-[#1877F2]/30 border border-[#1877F2]/50 text-white text-sm font-semibold transition-colors"
            >
              <Facebook className="w-4 h-4 text-[#60A5FA]" />
              <span>Facebook পেজ</span>
            </a>
          </div>
        </div>

        <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#D4AF37]">
              <Truck className="w-4 h-4" />
              <span>সার্ভিস এলাকা ও ডেলিভারি হাব</span>
            </div>
            <h2 className="text-xl font-bold text-white">খুলনা শোরুম ও সারাদেশে ডেলিভারি</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              আমাদের মূল ডেলিভারি সেন্টার খুলনা সদরে অবস্থিত। খুলনা শহরের মধ্যে ১–২ কার্যদিবসে ({formatTaka(settings.deliveryInsideKhulna)}) এবং খুলনার বাইরে ৬৪ জেলায় ২–৪ কার্যদিবসের মধ্যে ({formatTaka(settings.deliveryOutsideKhulna)}) পার্সেল পাঠানো হয়।
            </p>
            <div className="pt-2 space-y-2 text-xs text-slate-400">
              <div>• খুলনা শহরের ক্রেতারা ফোনে সময় নিশ্চিত করে সরাসরি পার্টস সংগ্রহ করতে পারেন।</div>
              <div>• পাইকারি ও ওয়ার্কশপ অর্ডারের জন্য কুরিয়ার ট্রান্সপোর্ট বুকিং সুবিধা রয়েছে।</div>
            </div>
          </div>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Khulna Sadar, Khulna, Bangladesh')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors"
          >
            <MapPin className="w-4 h-4" />
            <span>Google Maps-এ খুলনা দেখুন</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

export function DeliveryReturnPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">ডেলিভারি ও রিটার্ন নীতিমালা</h1>
        <p className="text-sm text-slate-400 mt-1">স্বচ্ছ কুরিয়ার ডেলিভারি, রিটার্ন ও রিফান্ড নির্দেশিকা</p>
      </div>

      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-300 leading-relaxed">
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">১. ডেলিভারি চার্জ</h2>
          <p>
            খুলনা শহরের ভেতরে ডেলিভারি চার্জ <span className="font-mono-num text-white font-semibold">{formatTaka(settings.deliveryInsideKhulna)}</span> এবং খুলনার বাইরে বাংলাদেশের যেকোনো জেলায় ডেলিভারি চার্জ <span className="font-mono-num text-white font-semibold">{formatTaka(settings.deliveryOutsideKhulna)}</span>।
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">২. ডেলিভারি সময়সীমা</h2>
          <p>
            অর্ডার কনফার্ম হওয়ার পর খুলনা শহরের ভেতরে <strong className="text-white">১–২ কার্যদিবস</strong> এবং খুলনার বাইরে সারাদেশে <strong className="text-white">২–৪ কার্যদিবসের</strong> মধ্যে পণ্য পৌঁছে দেওয়া হয়। প্রাকৃতিক দুর্যোগ বা সরকারি ছুটির ক্ষেত্রে কুরিয়ার সময় সামান্য বাড়তে পারে।
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৩. কুরিয়ার পার্টনার</h2>
          <p>
            হোম ডেলিভারির জন্য আমরা <strong className="text-white">Steadfast Courier</strong> ও <strong className="text-white">RedX</strong> ব্যবহার করি। এছাড়া পাইকারি বা ভারী পার্সেল বুকিংয়ের ক্ষেত্রে <strong className="text-white">সুন্দরবন কুরিয়ার সার্ভিস (Sundarban Courier)</strong> ও <strong className="text-white">SA পরিবহন</strong>-এর মাধ্যমে পণ্য পাঠানো হয়।
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৪. পণ্য যাচাই ও রিটার্ন শর্তাবলী</h2>
          <p>
            কুরিয়ার ডেলিভারি ম্যানের সামনেই পার্সেল খুলে পণ্যের সঠিক মডেল, কালার ও অক্ষত অবস্থা চেক করে নেওয়ার অনুরোধ করা হচ্ছে। যদি আমাদের ভুলের কারণে ভিন্ন প্রোডাক্ট, ভাঙা বা ত্রুটিপূর্ণ পার্টস পৌঁছে থাকে, তাহলে ডেলিভারির <strong className="text-white">৭ দিনের মধ্যে</strong> প্রমাণসহ জানালে কোনো অতিরিক্ত ডেলিভারি চার্জ ছাড়াই পণ্য পরিবর্তন (Replacement) করে দেওয়া হবে। ক্রেতা নিজ পছন্দে বা ভুল বাইক মডেল অর্ডার করে পরিবর্তন করতে চাইলে আসা-যাওয়ার কুরিয়ার চার্জ ক্রেতাকে বহন করতে হবে এবং পণ্যটি অব্যবহৃত ও অক্ষত প্যাকেজিংয়ে থাকতে হবে।
          </p>
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৫. রিফান্ড নীতিমালা (Refund Policy)</h2>
          <p>
            অগ্রিম পেমেন্ট করা কোনো অর্ডার স্টক না থাকার কারণে বাতিল হলে অথবা রিটার্ন গৃহীত পণ্য রিফান্ডের উপযোগী হলে, পণ্য ফেরত পাওয়ার <strong className="text-white">৩–৫ কার্যদিবসের মধ্যে</strong> গ্রাহকের নির্ধারিত bKash বা Nagad নম্বরে সম্পূর্ণ টাকা ফেরত পাঠানো হয়।
          </p>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const { settings } = useStore();
  const displayPhone = formatPhoneDisplay(settings.phoneNumber);

  const faqs = [
    {
      q: '১. ডেলিভারি চার্জ কত এবং কত দিনে হাতে পাব?',
      a: `খুলনা শহরের ভেতরে ডেলিভারি চার্জ ${formatTaka(settings.deliveryInsideKhulna)} (সময় ১–২ কার্যদিবস) এবং খুলনার বাইরে সারাদেশে ডেলিভারি চার্জ ${formatTaka(settings.deliveryOutsideKhulna)} (সময় ২–৪ কার্যদিবস)।`,
    },
    {
      q: '২. অর্ডার করতে কি আগে টাকা দিতে হবে?',
      a: 'সাধারণত আপনি সম্পূর্ণ ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা পরিশোধ করতে পারবেন। তবে বিশেষ ক্ষেত্রে বা পাইকারি/কন্ডিশন বুকিংয়ে bKash বা Nagad-এ ডেলিভারি চার্জ অ্যাডভান্স প্রযোজ্য হতে পারে।',
    },
    {
      q: '৩. কোন কুরিয়ারের মাধ্যমে পার্টস পাঠানো হয়?',
      a: 'খুচরা হোম ডেলিভারির জন্য Steadfast ও RedX কুরিয়ার এবং পাইকারি কার্টনের জন্য সুন্দরবন কুরিয়ার সার্ভিস ও SA পরিবহন ব্যবহার করা হয়।',
    },
    {
      q: '৪. ভুল বা ভাঙা পার্টস পেলে রিটার্ন বা পরিবর্তন করা যাবে কি?',
      a: 'হ্যাঁ। ডেলিভারি ম্যানের সামনে চেক করার সময় কোনো ত্রুটি বা ভুল পার্টস দেখলে সাথে সাথে আমাদের জানান অথবা ৭ দিনের মধ্যে WhatsApp-এ ছবি/ভিডিও পাঠান—বিনা খরচে পরিবর্তন করে দেওয়া হবে।',
    },
    {
      q: '৫. পার্টসের গুণগত মান ও ওয়ারেন্টি কেমন?',
      a: 'প্রতিটি LED লাইট, হর্ন, মিটার ও ইলেকট্রিক্যাল পার্টস পাঠানোর আগে টেস্ট করে প্যাক করা হয়। ৭ দিনের রিপ্লেসমেন্ট সাপোর্ট রয়েছে (শারীরিক ক্ষতি বা শর্ট-সার্কিট/পোড়া ব্যতীত)।',
    },
    {
      q: '৬. অর্ডার কনফার্ম করার পর কীভাবে ট্র্যাক করব?',
      a: 'অর্ডার সম্পন্ন হলে আপনি একটি JSM-... অর্ডার নম্বর পাবেন। ওয়েবসাইটের "ট্র্যাক অর্ডার" পেজে অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে ডেলিভারির লাইভ অবস্থান দেখতে পারবেন।',
    },
    {
      q: '৭. আমার বাইকের সাথে পার্টসটি লাগবে কিনা বুঝব কীভাবে?',
      a: 'হোমপেজ ও ব্র্যান্ড পেজে থাকা "আমার বাইকের পার্টস খুঁজুন" টুল দিয়ে ব্র্যান্ড ও মডেল বেছে নিন। এছাড়া প্রতিটি প্রোডাক্ট পেজে Compatible Bike Models দেওয়া আছে অথবা WhatsApp-এ (' + displayPhone + ') বাইকের ছবি পাঠিয়ে নিশ্চিত হতে পারেন।',
    },
    {
      q: '৮. পাইকারি (Wholesale) দামে পার্টস নেওয়ার নিয়ম কী?',
      a: `দোকান বা গ্যারেজের জন্য সর্বনিম্ন ${settings.wholesaleMinQty} টি পণ্য অথবা ${formatTaka(settings.wholesaleMinAmount)} মূল্যের অর্ডারে পাইকারি রেট প্রযোজ্য। "পাইকারি" পেজের ফর্ম পূরণ করে বা WhatsApp-এ তালিকা পাঠিয়ে রেট জেনে নিতে পারেন।`,
    },
    {
      q: '৯. খুলনায় সরাসরি এসে কি পার্টস নেওয়া যাবে?',
      a: `হ্যাঁ, ${settings.openingHoursBn} এর মধ্যে ফোনে (${displayPhone}) যোগাযোগ করে খুলনা সদর থেকে সরাসরি সংগ্রহ করতে পারবেন।`,
    },
  ];

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">সাধারণ জিজ্ঞাসা (FAQ)</h1>
        <p className="text-sm text-slate-400 mt-1">অর্ডার, ডেলিভারি, রিটার্ন ও পাইকারি সংক্রান্ত প্রশ্নের উত্তর</p>
      </div>
      <div className="space-y-4">
        {faqs.map((item, idx) => (
          <div key={idx} className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-2">
            <h2 className="text-base font-semibold text-[#FDE68A]">{item.q}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">প্রাইভেসি পলিসি (Privacy Policy)</h1>
        <p className="text-sm text-slate-400 mt-1">JS Moto Deco গ্রাহকের তথ্যের গোপনীয়তা নীতি</p>
      </div>

      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-300 leading-relaxed">
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">১. আমরা কী তথ্য সংগ্রহ করি</h2>
          <p>
            অর্ডার প্রক্রিয়াকরণের জন্য আমরা শুধুমাত্র গ্রাহকের নাম, মোবাইল নম্বর, জেলা/উপজেলা, ডেলিভারি ঠিকানা এবং বাইকের মডেল সংক্রান্ত ঐচ্ছিক নোট সংগ্রহ করি। আমরা কোনো ব্যাংক কার্ড বা পিন নম্বর সংগ্রহ করি না।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">২. তথ্যের ব্যবহার</h2>
          <p>
            সংগৃহীত তথ্য কেবলমাত্র আপনার অর্ডার কনফার্মেশন, কুরিয়ার পার্সেল বুকিং, ওয়েবসাইটে অর্ডার ট্র্যাকিং এবং ডেলিভারি সংক্রান্ত যোগাযোগের কাজে ব্যবহৃত হয়।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৩. ডেটা সুরক্ষা ও তৃতীয় পক্ষ</h2>
          <p>
            আপনার ব্যক্তিগত তথ্য কোনো বিজ্ঞাপনদাতা বা তৃতীয় পক্ষের কাছে বিক্রি বা হস্তান্তর করা হয় না। কুরিয়ার ডেলিভারি সম্পন্ন করার জন্য শুধুমাত্র প্রয়োজনীয় ঠিকানা ও ফোন নম্বর নির্ধারিত কুরিয়ার পার্টনারের সাথে শেয়ার করা হয়। ডেটাবেসে সংরক্ষিত অর্ডার তথ্য নিরাপদ অ্যাক্সেস কন্ট্রোলের অধীনে সুরক্ষিত থাকে।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৪. কার্ট ও ব্রাউজার স্টোরেজ</h2>
          <p>
            আপনার শপিং কার্টের আইটেম ধরে রাখতে ব্রাউজারের লোকাল স্টোরেজ ব্যবহার করা হয়, যাতে পেজ রিলোড করলেও আপনার বাছাইকৃত পার্টস মুছে না যায়।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৫. তথ্যের সংশোধন বা যোগাযোগ</h2>
          <p>
            আপনার অর্ডারের তথ্য সংশোধন বা প্রাইভেসি সংক্রান্ত যেকোনো প্রশ্নে{' '}
            <span className="font-mono-num text-white">{formatPhoneDisplay(settings.phoneNumber)}</span> নম্বরে অথবা{' '}
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className="text-[#FDE68A] underline">
                {settings.contactEmail}
              </a>
            )}{' '}
            ঠিকানায় যোগাযোগ করুন।
          </p>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useStore();
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">ব্যবহারের শর্তাবলী (Terms & Conditions)</h1>
        <p className="text-sm text-slate-400 mt-1">JS Moto Deco থেকে কেনাকাটার সাধারণ শর্তসমূহ</p>
      </div>

      <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-6 sm:p-8 space-y-5 text-sm text-slate-300 leading-relaxed">
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">১. অর্ডার ও কনফার্মেশন</h2>
          <p>
            ওয়েবসাইট বা WhatsApp-এর মাধ্যমে সঠিক মোবাইল নম্বর ও পূর্ণ ডেলিভারি ঠিকানা দিয়ে অর্ডার করার পর আমাদের প্রতিনিধি প্রয়োজনে কল করে অর্ডার যাচাই করতে পারেন। ভুল ঠিকানা বা অকার্যকর নম্বরের ক্ষেত্রে অর্ডার বাতিল হতে পারে।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">২. পণ্যের মূল্য ও স্টক</h2>
          <p>
            বাজারদর ও আমদানি খরচ অনুযায়ী পার্টসের দাম ও স্টক যেকোনো সময় পরিবর্তিত হতে পারে। তবে অর্ডার কনফার্ম করার সময় ইনভয়েসে যে মূল্য প্রদর্শিত হবে, সেটিই চূড়ান্ত হিসেবে গণ্য হবে।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৩. ডেলিভারি ও পার্সেল গ্রহণ</h2>
          <p>
            খুলনায় ১–২ কার্যদিবস ({formatTaka(settings.deliveryInsideKhulna)}) এবং সারাদেশে ২–৪ কার্যদিবসের ({formatTaka(settings.deliveryOutsideKhulna)}) মধ্যে ডেলিভারি প্রদান করা হয়। ক্যাশ অন ডেলিভারিতে অর্ডারকৃত পার্সেল ডেলিভারির সময় গ্রহণ না করলে ভবিষ্যতে অ্যাডভান্স পেমেন্ট প্রযোজ্য হতে পারে।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৪. ইলেকট্রিক্যাল পার্টস ও ফিটিং</h2>
          <p>
            হেডলাইট, ফগ লাইট, হর্ন, ডিজিটাল মিটার ও সুইচ অবশ্যই দক্ষ মোটরসাইকেল মেকানিকের মাধ্যমে ফিটিং করার পরামর্শ দেওয়া হচ্ছে। ভুল ওয়্যারিং বা ওভার-ভোল্টেজের কারণে সৃষ্ট ক্ষতি ওয়ারেন্টির আওতায় পড়বে না।
          </p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#FDE68A] mb-1">৫. রিটার্ন ও বিরোধ নিষ্পত্তি</h2>
          <p>
            পণ্য পরিবর্তন বা রিফান্ড সংক্রান্ত সকল বিষয় আমাদের{' '}
            <span className="text-white">ডেলিভারি ও রিটার্ন নীতিমালা</span> অনুযায়ী পরিচালিত হবে। যেকোনো সহায়তার জন্য হটলাইন{' '}
            <span className="font-mono-num text-white">{formatPhoneDisplay(settings.phoneNumber)}</span>-এ যোগাযোগ করুন।
          </p>
        </div>
      </div>
    </div>
  );
}

export function TrustNoticeBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs text-slate-400">
      <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
      <span>JS Moto Deco Verified Storefront</span>
    </div>
  );
}
