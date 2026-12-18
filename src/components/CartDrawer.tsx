import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatTaka } from '../utils/formatters';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  onNavigate: (path: string) => void;
}

export function CartDrawer({ onNavigate }: CartDrawerProps) {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const goCheckout = () => {
    setIsCartOpen(false);
    onNavigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs no-print">
      <div
        className="fixed inset-0"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative w-full max-w-md bg-[#0B1120] border-l border-slate-800 h-full flex flex-col z-10">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="text-lg font-bold text-white">আপনার শপিং কার্ট</h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="বন্ধ করুন"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">আপনার কার্ট এখনো খালি।</p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  onNavigate('/shop');
                }}
                className="px-5 py-2.5 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-sm hover:bg-[#E5C158] transition-colors"
              >
                সব পার্টস দেখুন
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.product.id}-${item.variant}`}
                className="flex gap-3.5 pb-4 border-b border-slate-800/80"
              >
                <SafeImage
                  src={item.product.images[0]}
                  alt={item.product.nameBn}
                  className="w-20 h-16 rounded-lg object-cover bg-[#070B14] shrink-0 border border-slate-800"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="text-sm font-semibold text-slate-100 truncate">
                    {item.product.nameBn}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">
                    {item.variant} · {formatTaka(item.product.price)}
                  </p>

                  <div className="flex items-center justify-between pt-1.5">
                    <div className="inline-flex items-center border border-slate-700 rounded-lg bg-[#070B14]">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.variant, item.qty - 1)
                        }
                        aria-label="পরিমাণ কমান"
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono-num text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQty(item.product.id, item.variant, item.qty + 1)
                        }
                        aria-label="পরিমাণ বাড়ান"
                        className="w-8 h-8 inline-flex items-center justify-center text-slate-300 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-[#FDE68A] font-mono-num">
                        {formatTaka(item.product.price * item.qty)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product.id, item.variant)}
                        aria-label="মুছে ফেলুন"
                        className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-800 bg-[#080D19] space-y-3">
            <div className="flex justify-between text-sm text-slate-300">
              <span>প্রোডাক্ট মূল্য (Subtotal)</span>
              <span className="font-mono-num font-semibold text-white">
                {formatTaka(cartSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-400">
              <span>ডেলিভারি চার্জ (খুলনা / সারাদেশ)</span>
              <span className="font-mono-num">
                {formatTaka(settings.deliveryInsideKhulna)} – {formatTaka(settings.deliveryOutsideKhulna)}
              </span>
            </div>
            <button
              type="button"
              onClick={goCheckout}
              className="w-full h-12 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors cursor-pointer"
            >
              ক্যাশ অন ডেলিভারি অর্ডার করুন
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
