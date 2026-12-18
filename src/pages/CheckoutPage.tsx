import { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { BD_DISTRICTS } from '../data/districts';
import { useStore } from '../context/StoreContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PaymentMethod } from '../types/store';
import {
  formatTaka,
  generateOrderNumber,
  isConfiguredPaymentNumber,
  isValidBdPhone,
  normalizeBdPhone,
} from '../utils/formatters';
import { handleSpaNavClick } from '../utils/seo';
import { SafeImage } from '../components/SafeImage';

interface CheckoutPageProps {
  onNavigate: (path: string) => void;
}

const RECENT_ORDERS_KEY = 'jsmotodeco_recent_orders_v1';

export function CheckoutPage({ onNavigate }: CheckoutPageProps) {
  const {
    cart,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    settings,
    refreshStoreData,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Khulna');
  const [upazila, setUpazila] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const deliveryCharge = useMemo(() => {
    return district === 'Khulna'
      ? settings.deliveryInsideKhulna
      : settings.deliveryOutsideKhulna;
  }, [district, settings.deliveryInsideKhulna, settings.deliveryOutsideKhulna]);

  const grandTotal = cartSubtotal + deliveryCharge;
  const hasBkash = isConfiguredPaymentNumber(settings.bkashNumber);
  const hasNagad = isConfiguredPaymentNumber(settings.nagadNumber);
  const showBkashOption = hasBkash;
  const showNagadOption = hasNagad;

  const checkRecentDuplicate = (normalizedPhone: string): boolean => {
    try {
      const raw = localStorage.getItem(RECENT_ORDERS_KEY);
      if (!raw) return false;
      const list = JSON.parse(raw) as { phone: string; ts: number }[];
      const threeMinsAgo = Date.now() - 3 * 60 * 1000;
      return list.some((entry) => entry.phone === normalizedPhone && entry.ts > threeMinsAgo);
    } catch {
      return false;
    }
  };

  const recordRecentOrder = (normalizedPhone: string) => {
    try {
      const raw = localStorage.getItem(RECENT_ORDERS_KEY);
      const list = raw ? (JSON.parse(raw) as { phone: string; ts: number }[]) : [];
      const fresh = list.filter((e) => e.ts > Date.now() - 10 * 60 * 1000);
      fresh.push({ phone: normalizedPhone, ts: Date.now() });
      localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage failures
    }
  };

  const submitOrder = async (bypassDuplicateCheck = false) => {
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('আপনার কার্টে কোনো প্রোডাক্ট নেই।');
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg('দয়া করে আপনার সঠিক নাম লিখুন।');
      return;
    }

    const normalizedPhone = normalizeBdPhone(phone);
    if (!isValidBdPhone(normalizedPhone)) {
      setErrorMsg('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01840955009)।');
      return;
    }
    if (!district) {
      setErrorMsg('জেলা সিলেক্ট করুন।');
      return;
    }
    if (upazila.trim().length < 2) {
      setErrorMsg('থানা বা উপজেলার নাম লিখুন।');
      return;
    }
    if (address.trim().length < 4) {
      setErrorMsg('বিস্তারিত ডেলিভারি ঠিকানা লিখুন।');
      return;
    }

    const isChosenWalletAvailable =
      (paymentMethod === 'bkash_advance' && showBkashOption) ||
      (paymentMethod === 'nagad_advance' && showNagadOption);
    const chosenPayment: PaymentMethod = isChosenWalletAvailable ? paymentMethod : 'cod';

    if (chosenPayment !== 'cod' && trxId.trim().length < 4) {
      setErrorMsg('অ্যাডভান্স পেমেন্ট পাঠিয়ে থাকলে ট্রানজেকশন আইডি (TrxID) লিখুন।');
      return;
    }

    if (!bypassDuplicateCheck && checkRecentDuplicate(normalizedPhone)) {
      setDuplicateWarning(true);
      return;
    }

    setSubmitting(true);
    setDuplicateWarning(false);

    try {
      const orderNumber = generateOrderNumber();
      const orderId = `${orderNumber.toLowerCase()}-${Date.now()}`;
      const trackingId = `${orderNumber}_${normalizedPhone}`;
      const now = serverTimestamp();

      const batch = writeBatch(db);

      // Verify and decrement stock for real Firestore products
      for (const item of cart) {
        if (item.qty <= 0) continue;
        const prodRef = doc(db, 'products', item.product.id);
        const prodSnap = await getDoc(prodRef);
        if (prodSnap.exists()) {
          const data = prodSnap.data();
          const currentStock = Number(data.stock || 0);
          const currentSales = Number(data.salesCount || 0);
          if (currentStock < item.qty) {
            setErrorMsg(
              `দুঃখিত, "${item.product.nameBn}" বর্তমানে মাত্র ${currentStock} টি স্টকে আছে।`
            );
            setSubmitting(false);
            return;
          }
          batch.update(prodRef, {
            stock: currentStock - item.qty,
            salesCount: currentSales + item.qty,
            updatedAt: now,
          });
        }
      }

      const orderItems = cart.map((item) => ({
        productId: item.product.id,
        slug: item.product.slug,
        sku: item.product.sku,
        nameBn: item.product.nameBn,
        nameEn: item.product.nameEn,
        variant: item.variant,
        qty: item.qty,
        price: item.product.price,
      }));

      const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);

      batch.set(doc(db, 'orders', orderId), {
        orderNumber,
        customerName: customerName.trim().slice(0, 120),
        phone: normalizedPhone,
        district,
        upazila: upazila.trim().slice(0, 80),
        address: address.trim().slice(0, 400),
        note: note.trim().slice(0, 400),
        items: orderItems,
        subtotal: cartSubtotal,
        deliveryCharge,
        totalAmount: grandTotal,
        paymentMethod: chosenPayment,
        trxId: chosenPayment === 'cod' ? '' : trxId.trim().slice(0, 40),
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });

      batch.set(doc(db, 'orderTracking', trackingId), {
        orderNumber,
        district,
        itemCount: totalQty,
        totalAmount: grandTotal,
        paymentMethod: chosenPayment,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      });

      await batch.commit();
      recordRecentOrder(normalizedPhone);

      const receiptPayload = {
        orderNumber,
        customerName: customerName.trim(),
        phone: normalizedPhone,
        district,
        upazila: upazila.trim(),
        address: address.trim(),
        note: note.trim(),
        items: orderItems,
        subtotal: cartSubtotal,
        deliveryCharge,
        totalAmount: grandTotal,
        paymentMethod: chosenPayment,
        trxId: chosenPayment === 'cod' ? '' : trxId.trim(),
      };
      sessionStorage.setItem(`order_receipt_${orderNumber}`, JSON.stringify(receiptPayload));
      sessionStorage.setItem(`auto_wa_${orderNumber}`, '1');

      clearCart();
      await refreshStoreData();
      showToast(`অর্ডার #${orderNumber} সফলভাবে কনফার্ম হয়েছে!`);
      onNavigate(`/order-confirmed/${orderNumber}`);
    } catch (err) {
      console.error('Checkout error:', err);
      try {
        handleFirestoreError(err, OperationType.WRITE, 'orders');
      } catch {
        setErrorMsg('অর্ডার সম্পন্ন করতে সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন অথবা WhatsApp-এ অর্ডার করুন।');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <h1 className="text-2xl font-bold text-white">আপনার কার্ট খালি</h1>
        <p className="text-sm text-slate-400">
          অর্ডার করতে আগে আপনার পছন্দের বাইক পার্টস কার্টে যোগ করুন।
        </p>
        <a
          href="/shop"
          onClick={(e) => handleSpaNavClick(e, '/shop', onNavigate)}
          className="inline-block px-6 py-3 rounded-lg bg-[#D4AF37] text-[#070B14] font-bold text-sm"
        >
          সব পার্টস দেখুন
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          ক্যাশ অন ডেলিভারি চেকআউট
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          কোনো অ্যাকাউন্ট বা লগইন ছাড়াই মাত্র ১ মিনিটে অর্ডার কনফার্ম করুন
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Delivery Details Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitOrder(false);
          }}
          className="lg:col-span-7 bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-white">ডেলিভারি তথ্য</h2>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-sm">
              {errorMsg}
            </div>
          )}

          {duplicateWarning && (
            <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-700 space-y-3">
              <div className="flex items-start gap-2.5 text-amber-200 text-sm">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold">ডুপ্লিকেট অর্ডার সতর্কতা!</div>
                  <p className="text-xs text-amber-200/90 mt-1">
                    এই মোবাইল নম্বর থেকে কিছুক্ষণ আগেই একটি অর্ডার করা হয়েছে। আপনি কি নিশ্চিতভাবে আরেকটি নতুন অর্ডার করতে চান?
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => submitOrder(true)}
                  className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-xs"
                >
                  হ্যাঁ, নতুন অর্ডার কনফার্ম করুন
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateWarning(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs"
                >
                  বাতিল করুন
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                আপনার নাম <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: মোঃ তানভীর হাসান"
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                মোবাইল নম্বর (১১ সংখ্যা) <span className="text-rose-400">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                জেলা (৬৪ জেলা) <span className="text-rose-400">*</span>
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                {BD_DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.labelBn}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-300">
                উপজেলা / থানা <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="যেমন: সোনাডাঙ্গা / দৌলতপুর / মিরপুর"
                className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              সম্পূর্ণ ঠিকানা (বাসা/রোড/বাজার) <span className="text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="যেমন: শিববাড়ি মোড়, রোড নং ৪, খুলনা"
              className="w-full p-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              বাইকের মডেল বা বিশেষ নোট (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="যেমন: Yamaha R15 V3, বিকেলে ডেলিভারি দিলে ভালো হয়"
              className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Payment Method */}
          <div className="pt-2 space-y-3 border-t border-slate-800">
            <div className="text-sm font-semibold text-white">পেমেন্ট পদ্ধতি</div>
            <div className="space-y-2.5">
              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-700 bg-[#070B14] cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod' || (!showBkashOption && !showNagadOption)}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-[#D4AF37]"
                />
                <div className="text-sm">
                  <div className="font-semibold text-white">
                    সম্পূর্ণ ক্যাশ অন ডেলিভারি (Cash on Delivery)
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                    প্রোডাক্ট হাতে পেয়ে ডেলিভারি ম্যানের কাছে মোট{' '}
                    <span className="font-mono-num text-[#FDE68A]">{formatTaka(grandTotal)}</span>{' '}
                    পরিশোধ করুন।
                  </p>
                </div>
              </label>

              {showBkashOption && (
                <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-700 bg-[#070B14] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'bkash_advance'}
                    onChange={() => setPaymentMethod('bkash_advance')}
                    className="mt-1 accent-[#D4AF37]"
                  />
                  <div className="text-sm">
                    <div className="font-semibold text-white">
                      অ্যাডভান্স ডেলিভারি চার্জ — bKash ({formatTaka(deliveryCharge)})
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      bKash নম্বর:{' '}
                      <span className="font-mono-num text-[#FDE68A] font-semibold">
                        {settings.bkashNumber}
                      </span>{' '}
                      · বাকি{' '}
                      <span className="font-mono-num text-white">{formatTaka(cartSubtotal)}</span>{' '}
                      ডেলিভারির সময় দেবেন।
                    </p>
                  </div>
                </label>
              )}

              {showNagadOption && (
                <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-700 bg-[#070B14] cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'nagad_advance'}
                    onChange={() => setPaymentMethod('nagad_advance')}
                    className="mt-1 accent-[#D4AF37]"
                  />
                  <div className="text-sm">
                    <div className="font-semibold text-white">
                      অ্যাডভান্স ডেলিভারি চার্জ — Nagad ({formatTaka(deliveryCharge)})
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      Nagad নম্বর:{' '}
                      <span className="font-mono-num text-[#FDE68A] font-semibold">
                        {settings.nagadNumber}
                      </span>{' '}
                      · বাকি{' '}
                      <span className="font-mono-num text-white">{formatTaka(cartSubtotal)}</span>{' '}
                      ডেলিভারির সময় দেবেন।
                    </p>
                  </div>
                </label>
              )}

              {((paymentMethod === 'bkash_advance' && showBkashOption) ||
                (paymentMethod === 'nagad_advance' && showNagadOption)) && (
                <div className="space-y-1.5 pl-1 sm:pl-2">
                  <label className="block text-xs font-medium text-[#FDE68A]">
                    bKash / Nagad ট্রানজেকশন আইডি (TrxID) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    placeholder="যেমন: 9K7A2X5M1Q"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-[#D4AF37]/60 text-sm font-mono-num text-white focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'অর্ডার প্রসেস হচ্ছে...'
                : `অর্ডার কনফার্ম করুন (${formatTaka(grandTotal)})`}
            </button>
            <p className="text-[11px] text-slate-400 text-center">
              অর্ডার কনফার্ম করার সাথে সাথে আপনার অর্ডার নম্বর তৈরি হবে এবং WhatsApp মেসেজ পাঠানোর অপশন চালু হবে।
            </p>
          </div>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-6 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-white">অর্ডার সামারি ({cart.length} টি আইটেম)</h2>

          <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.variant}`}
                className="flex gap-3 pb-3 border-b border-slate-800/80"
              >
                <SafeImage
                  src={item.product.images[0]}
                  alt={item.product.nameBn}
                  className="w-16 h-14 rounded-lg object-cover bg-[#070B14] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">
                    {item.product.nameBn}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {item.variant} · {formatTaka(item.product.price)}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-slate-700 rounded bg-[#070B14]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.product.id, item.variant, item.qty - 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-mono-num text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.product.id, item.variant, item.qty + 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-[#FDE68A] font-mono-num">
                        {formatTaka(item.product.price * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.variant)}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 pt-2 text-sm">
            <div className="flex justify-between text-slate-300">
              <span>প্রোডাক্ট মূল্য</span>
              <span className="font-mono-num font-semibold text-white">
                {formatTaka(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>ডেলিভারি চার্জ ({district === 'Khulna' ? 'খুলনার ভেতরে' : 'খুলনার বাইরে'})</span>
              <span className="font-mono-num font-semibold text-white">
                {formatTaka(deliveryCharge)}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-800 flex justify-between items-baseline">
              <span className="text-base font-bold text-white">সর্বমোট (Grand Total)</span>
              <span className="text-2xl font-bold text-[#FDE68A] font-mono-num">
                {formatTaka(grandTotal)}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-1 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>
                সম্ভাব্য ডেলিভারি:{' '}
                {district === 'Khulna' ? 'খুলনায় ১–২ কার্যদিবস' : 'সারাদেশে ২–৪ কার্যদিবস'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span>সঠিক ও অরিজিনাল পার্টস গ্যারান্টি · ক্যাশ অন ডেলিভারি</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
