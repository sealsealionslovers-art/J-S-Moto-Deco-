import { Printer, X } from 'lucide-react';
import { Order, StoreSettings } from '../../types/store';
import { formatPhoneDisplay, formatTaka, formatTimestamp } from '../../utils/formatters';

interface InvoicePrintModalProps {
  order: Order;
  settings: StoreSettings;
  onClose: () => void;
}

export function InvoicePrintModal({ order, settings, onClose }: InvoicePrintModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white text-slate-900 rounded-xl overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-slate-100 border-b border-slate-200 flex items-center justify-between no-print">
          <h2 className="font-bold text-slate-900">Invoice #{order.orderNumber}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>প্রিন্ট করুন</span>
            </button>
            <button
              onClick={onClose}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6 text-sm">
          <div className="flex justify-between items-start border-b border-slate-200 pb-5">
            <div>
              <h1 className="text-2xl font-bold text-slate-950">JS Moto Deco</h1>
              <p className="text-xs text-slate-600 mt-1">{settings.shopAddressBn}</p>
              <p className="text-xs text-slate-600 font-mono-num">
                Phone: {formatPhoneDisplay(settings.phoneNumber)}
                {settings.contactEmail ? ` · ${settings.contactEmail}` : ''}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                Cash on Delivery Invoice
              </div>
              <div className="text-lg font-bold font-mono-num text-slate-900">
                #{order.orderNumber}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {formatTimestamp(order.createdAt)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-slate-500 font-semibold">গ্রাহকের তথ্য (Bill To)</div>
              <div className="font-bold text-slate-900 mt-1">{order.customerName}</div>
              <div className="font-mono-num text-slate-700">{order.phone}</div>
              <div className="text-slate-700 mt-0.5">
                {order.address}, {order.upazila}, {order.district}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500 font-semibold">পেমেন্ট ও স্ট্যাটাস</div>
              <div className="mt-1 font-semibold uppercase">{order.status}</div>
              <div className="text-xs text-slate-600 mt-0.5">
                {order.paymentMethod === 'cod'
                  ? 'Cash on Delivery'
                  : `${order.paymentMethod} (TrxID: ${order.trxId})`}
              </div>
            </div>
          </div>

          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-slate-300 text-xs text-slate-600">
                <th className="py-2">পণ্য (Item)</th>
                <th className="py-2 text-center">পরিমাণ</th>
                <th className="py-2 text-right">একক দাম</th>
                <th className="py-2 text-right">মোট</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {order.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-2.5">
                    <div className="font-medium text-slate-900">{item.nameBn}</div>
                    <div className="text-xs text-slate-500">
                      {item.nameEn} · {item.variant} · {item.sku}
                    </div>
                  </td>
                  <td className="py-2.5 text-center font-mono-num">{item.qty}</td>
                  <td className="py-2.5 text-right font-mono-num">{formatTaka(item.price)}</td>
                  <td className="py-2.5 text-right font-mono-num font-semibold">
                    {formatTaka(item.price * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-slate-300 pt-4 space-y-1.5 text-right">
            <div className="text-slate-600">
              প্রোডাক্ট মূল্য: <span className="font-mono-num font-semibold">{formatTaka(order.subtotal)}</span>
            </div>
            <div className="text-slate-600">
              ডেলিভারি চার্জ: <span className="font-mono-num font-semibold">{formatTaka(order.deliveryCharge)}</span>
            </div>
            <div className="text-lg font-bold text-slate-950 pt-1">
              সর্বমোট বিল: <span className="font-mono-num">{formatTaka(order.totalAmount)}</span>
            </div>
          </div>

          {order.note && (
            <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded border border-slate-200">
              গ্রাহকের নোট: {order.note}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
