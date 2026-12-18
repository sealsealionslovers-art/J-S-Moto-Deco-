import { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsappUrl, formatPhoneDisplay, formatTaka, toTelHref } from '../utils/formatters';

export function WholesalePage() {
  const { settings } = useStore();
  const [shopName, setShopName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [itemsNeeded, setItemsNeeded] = useState('');

  const handleWholesaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `আসসালামু আলাইকুম JS Moto Deco!\nআমি পাইকারি (Wholesale) পার্টস নিতে চাই:\n• দোকান/নাম: ${shopName}\n• মোবাইল: ${ownerPhone}\n• জেলা: ${district}\n• প্রয়োজনীয় পার্টস:\n${itemsNeeded}`;
    const url = buildWhatsappUrl(settings.whatsappNumber, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="border-b border-slate-800 pb-6 space-y-2">
        <div className="text-xs font-semibold text-[#D4AF37]">পাইকারি ক্রেতা ও ডিলার প্রোগ্রাম</div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          JS Moto Deco পাইকারি (Wholesale) পার্টস সরবরাহ
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          সারাদেশের মোটরসাইকেল পার্টস ব্যবসায়ী, গ্যারেজ ও সার্ভিস সেন্টারে খুলনা থেকে সরাসরি কুরিয়ারে পাইকারি দামে পণ্য পাঠানো হয়।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5 bg-[#0C1322] border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-bold text-white">পাইকারি অর্ডারের শর্তাবলী</h2>
          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <span>
                সর্বনিম্ন অর্ডার পরিমাণ:{' '}
                <strong className="font-mono-num text-[#FDE68A]">
                  {settings.wholesaleMinQty} পিস
                </strong>{' '}
                অথবা{' '}
                <strong className="font-mono-num text-[#FDE68A]">
                  {formatTaka(settings.wholesaleMinAmount)}
                </strong>
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <span>সকল ব্র্যান্ডের LED লাইট, হর্ন, মিটার, সুইচ, মিরর, ব্রেক প্যাড ও ইঞ্জিন পার্টস মজুদ।</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <span>কুরিয়ার ট্রান্সপোর্ট ও ক্যাশ অন ডেলিভারি / কন্ডিশন বুকিং সুবিধা।</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
              <span>
                সরাসরি কল বা WhatsApp:{' '}
                <a href={toTelHref(settings.whatsappNumber)} className="font-mono-num text-white hover:underline">
                  {formatPhoneDisplay(settings.whatsappNumber)}
                </a>
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleWholesaleSubmit}
          className="lg:col-span-7 bg-[#0C1322] border border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-white">পাইকারি রেট জানতে ফর্ম পূরণ করুন</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">দোকান বা আপনার নাম *</label>
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="যেমন: মদিনা অটো পার্টস"
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300">মোবাইল নম্বর *</label>
              <input
                type="tel"
                required
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">জেলা / এলাকা *</label>
            <input
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="যেমন: যশোর / সাতক্ষীরা / ঢাকা"
              className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-slate-300">যেসব পার্টস ও পরিমাণ প্রয়োজন *</label>
            <textarea
              required
              rows={4}
              value={itemsNeeded}
              onChange={(e) => setItemsNeeded(e.target.value)}
              placeholder="যেমন: মিনি প্রজেক্টর লাইট ১০ পিস, স্নেইল হর্ন ১২ পিস, ইরিডিয়াম প্লাগ ২০ পিস..."
              className="w-full p-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 h-12 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp-এ পাইকারি তালিকা পাঠান</span>
          </button>
        </form>
      </div>
    </div>
  );
}
