import { useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { CheckCircle2, Clock, PackageCheck, Search, Truck, XCircle } from 'lucide-react';
import { db } from '../firebase';
import { OrderStatus, OrderTracking } from '../types/store';
import { formatTaka, formatTimestamp, isValidBdPhone, normalizeBdPhone } from '../utils/formatters';

const STATUS_STEPS: { key: OrderStatus; labelBn: string; descBn: string }[] = [
  { key: 'pending', labelBn: 'পেন্ডিং (Pending)', descBn: 'আপনার অর্ডারটি পাওয়া গেছে' },
  { key: 'confirmed', labelBn: 'কনফার্মড (Confirmed)', descBn: 'প্যাকিং ও ডেলিভারির জন্য প্রস্তুত' },
  { key: 'shipped', labelBn: 'কুরিয়ারে পাঠানো হয়েছে (Shipped)', descBn: 'পণ্য ডেলিভারির পথে রয়েছে' },
  { key: 'delivered', labelBn: 'ডেলিভারি সম্পন্ন (Delivered)', descBn: 'সফলভাবে গ্রাহকের হাতে পৌঁছেছে' },
];

export function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setTracking(null);

    const cleanOrder = orderNumber.trim().toUpperCase();
    const cleanPhone = normalizeBdPhone(phone);

    if (!cleanOrder.startsWith('JSM-')) {
      setErrorMsg('সঠিক অর্ডার নম্বর লিখুন (যেমন: JSM-261217-1234)।');
      return;
    }
    if (!isValidBdPhone(cleanPhone)) {
      setErrorMsg('অর্ডারে ব্যবহৃত ১১ সংখ্যার মোবাইল নম্বরটি লিখুন।');
      return;
    }

    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'orderTracking', `${cleanOrder}_${cleanPhone}`));
      if (!snap.exists()) {
        setErrorMsg('এই অর্ডার নম্বর এবং মোবাইল নম্বরের সাথে কোনো অর্ডার মেলেনি।');
      } else {
        setTracking({
          id: snap.id,
          ...(snap.data() as Omit<OrderTracking, 'id'>),
        });
      }
    } catch {
      setErrorMsg('তথ্য যাচাই করতে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = tracking
    ? STATUS_STEPS.findIndex((s) => s.key === tracking.status)
    : -1;

  return (
    <div className="max-w-[780px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">অর্ডার ট্র্যাক করুন</h1>
        <p className="text-sm text-slate-400">
          আপনার অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে ডেলিভারির বর্তমান অবস্থা জানুন
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-3"
      >
        <input
          type="text"
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="অর্ডার নম্বর (JSM-...)"
          className="sm:col-span-5 h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#D4AF37]"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="মোবাইল (01XXXXXXXXX)"
          className="sm:col-span-4 h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#D4AF37]"
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-3 h-11 px-4 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'খুঁজছে...' : 'ট্র্যাক করুন'}</span>
        </button>
      </form>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-200 text-sm text-center">
          {errorMsg}
        </div>
      )}

      {tracking && (
        <div className="bg-[#0C1322] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="text-xs text-slate-400">অর্ডার নম্বর</div>
              <div className="text-xl font-bold font-mono-num text-[#FDE68A]">
                {tracking.orderNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">মোট বিল ({tracking.itemCount} টি আইটেম)</div>
              <div className="text-xl font-bold font-mono-num text-white">
                {formatTaka(tracking.totalAmount)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs text-slate-300">
            <div>
              <span className="text-slate-500 block">জেলা</span>
              <span className="font-medium text-white">{tracking.district}</span>
            </div>
            <div>
              <span className="text-slate-500 block">অর্ডারের সময়</span>
              <span className="font-medium text-white">{formatTimestamp(tracking.createdAt)}</span>
            </div>
            <div>
              <span className="text-slate-500 block">সর্বশেষ আপডেট</span>
              <span className="font-medium text-white">{formatTimestamp(tracking.updatedAt)}</span>
            </div>
          </div>

          {tracking.status === 'cancelled' ? (
            <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 flex items-center gap-3 text-rose-200 text-sm">
              <XCircle className="w-5 h-5 shrink-0" />
              <span>এই অর্ডারটি বাতিল (Cancelled) করা হয়েছে।</span>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {STATUS_STEPS.map((step, idx) => {
                const done = idx <= activeIdx;
                const Icon =
                  idx === 0
                    ? Clock
                    : idx === 1
                    ? PackageCheck
                    : idx === 2
                    ? Truck
                    : CheckCircle2;
                return (
                  <div
                    key={step.key}
                    className={`flex items-start gap-3.5 p-3.5 rounded-xl border ${
                      done
                        ? 'bg-[#101B2E] border-[#D4AF37]/40 text-white'
                        : 'bg-[#070B14] border-slate-800/70 text-slate-500'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        done ? 'text-[#D4AF37]' : 'text-slate-600'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-semibold">{step.labelBn}</div>
                      <div className="text-xs opacity-80">{step.descBn}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
