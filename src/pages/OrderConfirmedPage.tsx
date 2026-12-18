import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, MessageCircle, Printer, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderItem, PaymentMethod } from '../types/store';
import { buildWhatsappUrl, formatPhoneDisplay, formatTaka } from '../utils/formatters';
import { handleSpaNavClick } from '../utils/seo';

interface ReceiptData {
  orderNumber: string;
  customerName: string;
  phone: string;
  district: string;
  upazila: string;
  address: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  trxId: string;
}

interface OrderConfirmedPageProps {
  orderNumber: string;
  onNavigate: (path: string) => void;
}

export function OrderConfirmedPage({ orderNumber, onNavigate }: OrderConfirmedPageProps) {
  const { settings, showToast } = useStore();
  const [receipt, setReceipt] = useState<ReceiptData | null>(() => {
    try {
      const raw = sessionStorage.getItem(`order_receipt_${orderNumber}`);
      return raw ? (JSON.parse(raw) as ReceiptData) : null;
    } catch {
      return null;
    }
  });
  const [autoRedirecting, setAutoRedirecting] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(`order_receipt_${orderNumber}`);
      if (raw) {
        setReceipt(JSON.parse(raw) as ReceiptData);
      }
    } catch {
      // Ignore storage error
    }
  }, [orderNumber]);

  const ownerWhatsappText = receipt
    ? `নতুন অর্ডার! #${receipt.orderNumber}\nনাম: ${receipt.customerName}\nমোবাইল: ${receipt.phone}\nঠিকানা: ${receipt.address}, ${receipt.upazila}, ${receipt.district}\nআইটেম:\n${receipt.items
        .map((i) => `- ${i.nameBn} (${i.variant}) x${i.qty} = ${formatTaka(i.price * i.qty)}`)
        .join('\n')}\nডেলিভারি: ${formatTaka(receipt.deliveryCharge)}\nসর্বমোট: ${formatTaka(receipt.totalAmount)}${
        receipt.trxId ? `\nTrxID: ${receipt.trxId}` : ''
      }${receipt.note ? `\nনোট: ${receipt.note}` : ''}`
    : `আসসালামু আলাইকুম JS Moto Deco! আমি অর্ডার #${orderNumber} কনফার্ম করেছি।`;

  const waUrl = buildWhatsappUrl(settings.whatsappNumber, ownerWhatsappText);

  useEffect(() => {
    let timer: number | undefined;
    try {
      const shouldAutoLaunch = sessionStorage.getItem(`auto_wa_${orderNumber}`) === '1';
      if (shouldAutoLaunch) {
        sessionStorage.removeItem(`auto_wa_${orderNumber}`);
        if (window.self === window.top) {
          setAutoRedirecting(true);
          timer = window.setTimeout(() => {
            window.location.assign(waUrl);
          }, 700);
        }
      }
    } catch {
      // Ignore storage/frame restrictions
    }
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [orderNumber, waUrl]);

  const copySummary = () => {
    navigator.clipboard?.writeText(ownerWhatsappText);
    showToast('অর্ডারের বিবরণ কপি করা হয়েছে!');
  };

  return (
    <div className="max-w-[780px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="bg-[#0C1322] border border-[#D4AF37]/50 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            আপনার অর্ডার সফলভাবে গৃহীত হয়েছে!
          </h1>
          <p className="text-sm text-slate-300">
            অর্ডার নম্বর:{' '}
            <span className="font-mono-num font-bold text-[#FDE68A] text-base">
              {orderNumber}
            </span>
          </p>
        </div>

        {/* Instant Owner Notification Box */}
        <div className="bg-[#0F1B14] border border-emerald-700/60 rounded-xl p-4 sm:p-5 space-y-3 no-print">
          <div className="text-sm font-semibold text-emerald-300">
            {autoRedirecting
              ? 'WhatsApp খোলা হচ্ছে — মেসেজটি সেন্ড (Send) করুন:'
              : 'দ্রুত কনফার্মেশনের জন্য দোকান মালিককে WhatsApp-এ অর্ডারটি পাঠান:'}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            আপনার অর্ডারের সব তথ্য JS Moto Deco-এর WhatsApp (
            <span className="font-mono-num">{formatPhoneDisplay(settings.whatsappNumber)}</span>)-এ পাঠাতে নিচের বাটনে ক্লিক করে Send চাপুন।
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp-এ অর্ডার পাঠান</span>
            </a>
            <button
              type="button"
              onClick={copySummary}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
            >
              <Copy className="w-4 h-4" />
              <span>অর্ডার তথ্য কপি</span>
            </button>
          </div>
        </div>

        {receipt && (
          <div className="space-y-4 border-t border-slate-800 pt-5 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-400">গ্রাহক</div>
                <div className="font-semibold text-white">{receipt.customerName}</div>
                <div className="font-mono-num text-slate-300">{receipt.phone}</div>
              </div>
              <div>
                <div className="text-xs text-slate-400">ডেলিভারি ঠিকানা</div>
                <div className="text-slate-200">
                  {receipt.address}, {receipt.upazila}, {receipt.district}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2">
              {receipt.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-slate-300">
                  <span>
                    {item.nameBn} ({item.variant}) × {item.qty}
                  </span>
                  <span className="font-mono-num text-white">
                    {formatTaka(item.price * item.qty)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-slate-400 pt-2 border-t border-slate-800/60">
                <span>ডেলিভারি চার্জ</span>
                <span className="font-mono-num">{formatTaka(receipt.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#FDE68A] pt-1">
                <span>সর্বমোট</span>
                <span className="font-mono-num">{formatTaka(receipt.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800 no-print">
          <div className="flex flex-wrap gap-3">
            <a
              href="/track-order"
              onClick={(e) => handleSpaNavClick(e, '/track-order', onNavigate)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium"
            >
              <Search className="w-4 h-4 text-[#D4AF37]" />
              <span>অর্ডার ট্র্যাক করুন</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-sm"
            >
              <Printer className="w-4 h-4" />
              <span>রসিদ প্রিন্ট</span>
            </button>
          </div>
          <a
            href="/shop"
            onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
            className="text-sm text-[#FDE68A] hover:underline"
          >
            আরও শপিং করুন →
          </a>
        </div>
      </div>
    </div>
  );
}
