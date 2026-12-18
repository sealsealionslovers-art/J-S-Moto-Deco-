import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Download,
  Edit3,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
} from 'lucide-react';
import { AdminProductModal } from '../components/admin/AdminProductModal';
import { InvoicePrintModal } from '../components/admin/InvoicePrintModal';
import { useStore } from '../context/StoreContext';
import { BOOTSTRAPPED_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '../firebase';
import { Brand, Category, Order, OrderStatus, Product, StoreSettings } from '../types/store';
import {
  buildWhatsappUrl,
  downloadCsv,
  formatTaka,
  formatTimestamp,
  isTodayTimestamp,
  slugify,
} from '../utils/formatters';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'catalog' | 'settings';

export function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    loginAdminWithGoogle,
    loginAdminWithEmail,
    sendAdminVerificationEmail,
    logoutAdmin,
    products,
    categories,
    brands,
    settings,
    isCatalogSeeded,
    seedInitialCatalog,
    deleteSampleProducts,
    refreshStoreData,
    showToast,
  } = useStore();

  const [loginEmail, setLoginEmail] = useState(BOOTSTRAPPED_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Products tab state
  const [prodSearch, setProdSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(undefined);

  // Orders tab state
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  // Settings tab state
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  // Category & Brand quick-add state
  const [newCatBn, setNewCatBn] = useState('');
  const [newCatEn, setNewCatEn] = useState('');
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [brandModelsInput, setBrandModelsInput] = useState('');

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadOrders = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingOrders(true);
    try {
      const snap = await getDocs(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))
      );
      setOrders(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    } finally {
      setLoadingOrders(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadOrders();
    }
  }, [authReady, isAdmin, loadOrders]);

  // Dashboard KPIs
  const kpis = useMemo(() => {
    const todaysOrders = orders.filter((o) => isTodayTimestamp(o.createdAt));
    const pendingOrders = orders.filter((o) => o.status === 'pending');
    const todaysSales = todaysOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalProducts: products.length,
      todaysOrderCount: todaysOrders.length,
      pendingCount: pendingOrders.length,
      todaysSales,
    };
  }, [orders, products.length]);

  const filteredProducts = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.nameBn} ${p.nameEn} ${p.sku}`.toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (q) {
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.phone.includes(q) ||
          o.customerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderSearch, statusFilter]);

  const handleDeleteProduct = async (prod: Product) => {
    if (!window.confirm(`আপনি কি নিশ্চিত "${prod.nameBn}" ডিলিট করতে চান?`)) return;
    try {
      await deleteDoc(doc(db, 'products', prod.id));
      await refreshStoreData();
      showToast('প্রোডাক্ট ডিলিট হয়েছে।');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${prod.id}`);
    }
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    try {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      batch.update(doc(db, 'orders', order.id), {
        status: nextStatus,
        updatedAt: now,
      });

      const trackingId = `${order.orderNumber}_${order.phone}`;
      batch.set(
        doc(db, 'orderTracking', trackingId),
        {
          orderNumber: order.orderNumber,
          district: order.district,
          itemCount: order.items.reduce((s, i) => s + i.qty, 0),
          totalAmount: order.totalAmount,
          paymentMethod: order.paymentMethod,
          status: nextStatus,
          createdAt: order.createdAt || now,
          updatedAt: now,
        },
        { merge: true }
      );

      await batch.commit();
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
      );
      showToast(`অর্ডার #${order.orderNumber} এখন "${nextStatus}"`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'storefront'), {
        ...settingsForm,
        contactEmail: (settingsForm.contactEmail || '').trim(),
        deliveryInsideKhulna: Number(settingsForm.deliveryInsideKhulna) || 60,
        deliveryOutsideKhulna: Number(settingsForm.deliveryOutsideKhulna) || 120,
        wholesaleMinQty: Math.max(1, Math.floor(Number(settingsForm.wholesaleMinQty) || 10)),
        wholesaleMinAmount: Number(settingsForm.wholesaleMinAmount) || 5000,
        updatedAt: serverTimestamp(),
      });
      await refreshStoreData();
      showToast('দোকানের সেটিংস সেভ হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/storefront');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatBn.trim() || !newCatEn.trim()) return;
    const slug = slugify(newCatEn);
    if (!slug) return;
    try {
      const now = serverTimestamp();
      await setDoc(doc(db, 'categories', slug), {
        slug,
        nameBn: newCatBn.trim(),
        nameEn: newCatEn.trim(),
        iconName: 'Wrench',
        sortOrder: categories.length + 1,
        active: true,
        createdAt: now,
        updatedAt: now,
      });
      setNewCatBn('');
      setNewCatEn('');
      await refreshStoreData();
      showToast('নতুন ক্যাটাগরি যোগ হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${slug}`);
    }
  };

  const toggleCategoryActive = async (cat: Category) => {
    try {
      await setDoc(
        doc(db, 'categories', cat.id),
        {
          slug: cat.slug,
          nameBn: cat.nameBn,
          nameEn: cat.nameEn,
          iconName: cat.iconName || 'Wrench',
          sortOrder: cat.sortOrder,
          active: !cat.active,
          createdAt: cat.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        }
      );
      await refreshStoreData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `categories/${cat.id}`);
    }
  };

  const handleSaveBrandModels = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBrand) return;
    const models = brandModelsInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean)
      .slice(0, 40);
    try {
      await setDoc(doc(db, 'brands', editingBrand.id), {
        slug: editingBrand.slug,
        name: editingBrand.name,
        models,
        sortOrder: editingBrand.sortOrder,
        active: editingBrand.active,
        createdAt: editingBrand.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setEditingBrand(null);
      await refreshStoreData();
      showToast('বাইক মডেল তালিকা আপডেট হয়েছে!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `brands/${editingBrand.id}`);
    }
  };

  const exportProductsCsv = () => {
    downloadCsv(
      `jsmotodeco-products-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Name (BN)', 'Name (EN)', 'Category', 'Brand', 'Price', 'Old Price', 'Wholesale Price', 'Stock', 'Sample'],
      products.map((p) => [
        p.sku,
        p.nameBn,
        p.nameEn,
        p.categorySlug,
        p.brandSlug,
        p.price,
        p.oldPrice,
        p.wholesalePrice,
        p.stock,
        p.isSample ? 'Yes' : 'No',
      ])
    );
  };

  const exportOrdersCsv = () => {
    downloadCsv(
      `jsmotodeco-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order Number', 'Customer', 'Phone', 'District', 'Upazila', 'Address', 'Items', 'Subtotal', 'Delivery', 'Total', 'Payment', 'TrxID', 'Status'],
      orders.map((o) => [
        o.orderNumber,
        o.customerName,
        o.phone,
        o.district,
        o.upazila,
        o.address,
        o.items.map((i) => `${i.nameEn} (${i.variant}) x${i.qty}`).join('; '),
        o.subtotal,
        o.deliveryCharge,
        o.totalAmount,
        o.paymentMethod,
        o.trxId,
        o.status,
      ])
    );
  };

  if (!authReady) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center text-slate-400">
        অ্যাডমিন সেশন যাচাই হচ্ছে...
      </div>
    );
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      await loginAdminWithEmail(loginEmail, loginPassword);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setLoginError(
          'Firebase Console-এ এখনো Email/Password চালু করা হয়নি। Authentication → Sign-in method থেকে Email/Password চালু করুন।'
        );
      } else if (msg.includes('invalid-credential') || msg.includes('wrong-password') || msg.includes('user-not-found')) {
        setLoginError('ইমেইল বা পাসওয়ার্ড সঠিক নয়। Firebase Console → Authentication → Users-এ এই ইউজারটি তৈরি আছে কিনা দেখুন।');
      } else {
        setLoginError('লগইন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      }
    } finally {
      setLoggingIn(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[540px] mx-auto px-4 py-12">
        <div className="bg-[#0C1322] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-2">
            <ShieldCheck className="w-12 h-12 text-[#D4AF37] mx-auto" />
            <h1 className="text-2xl font-bold text-white">JS Moto Deco অ্যাডমিন লগইন</h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              ইমেইল-পাসওয়ার্ড অথবা Google অ্যাকাউন্ট দিয়ে নিরাপদে অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করুন।
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200 space-y-2">
              <div className="font-semibold">এই অ্যাকাউন্টে এখনো অ্যাডমিন অ্যাক্সেস নেই:</div>
              <div>ইমেইল: {user.email}</div>
              <div className="font-mono-num break-all">UID: {user.uid}</div>
              {!user.emailVerified && (
                <div className="pt-1 space-y-2">
                  <div className="text-amber-200">
                    আপনার ইমেইলটি এখনো ভেরিফাই করা হয়নি। নিচের বাটনে ক্লিক করে ভেরিফিকেশন ইমেইল পাঠিয়ে লিংকে ক্লিক করুন:
                  </div>
                  <button
                    type="button"
                    onClick={sendAdminVerificationEmail}
                    className="px-3 py-1.5 rounded bg-[#D4AF37] text-[#070B14] font-semibold"
                  >
                    ভেরিফিকেশন ইমেইল পাঠান
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={logoutAdmin}
                className="mt-2 px-3 py-1.5 rounded bg-slate-800 text-white block"
              >
                লগআউট করে অন্য অ্যাকাউন্টে যান
              </button>
            </div>
          )}

          {!user && (
            <div className="space-y-4">
              {loginError && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-200 text-xs leading-relaxed">
                  {loginError}
                </div>
              )}

              <form onSubmit={handleEmailLogin} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">অ্যাডমিন ইমেইল</label>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="admin@email.com"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-300">পাসওয়ার্ড</label>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="আপনার পাসওয়ার্ড দিন"
                    className="w-full h-11 px-3.5 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full h-12 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {loggingIn ? 'লগইন হচ্ছে...' : 'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন'}
                </button>
              </form>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <div className="flex-1 h-px bg-slate-800" />
                <span>অথবা</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>

              <button
                type="button"
                onClick={loginAdminWithGoogle}
                className="w-full h-11 rounded-lg bg-[#070B14] hover:bg-slate-800 border border-slate-700 text-slate-100 font-semibold text-sm transition-colors cursor-pointer"
              >
                Google অ্যাকাউন্ট দিয়ে দ্রুত লগইন করুন
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white">JS Moto Deco অ্যাডমিন প্যানেল</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            লগইন করা অ্যাকাউন্ট: <span className="text-[#FDE68A]">{user.email}</span>
          </p>
        </div>
        <button
          onClick={logoutAdmin}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-medium self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>লগআউট</span>
        </button>
      </div>

      {/* Mobile-friendly Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: ShieldCheck },
            { id: 'orders', label: `অর্ডার (${orders.length})`, icon: ShoppingCart },
            { id: 'products', label: `প্রোডাক্ট (${products.length})`, icon: Package },
            { id: 'catalog', label: 'ক্যাটাগরি ও ব্র্যান্ড', icon: Tag },
            { id: 'settings', label: 'সেটিংস ও পেমেন্ট', icon: Settings },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D4AF37] text-[#070B14]'
                  : 'bg-[#0C1322] border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="text-xs text-slate-400">মোট প্রোডাক্ট</div>
              <div className="text-2xl font-bold font-mono-num text-white mt-1">
                {kpis.totalProducts}
              </div>
            </div>
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="text-xs text-slate-400">আজকের অর্ডার</div>
              <div className="text-2xl font-bold font-mono-num text-[#FDE68A] mt-1">
                {kpis.todaysOrderCount}
              </div>
            </div>
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="text-xs text-slate-400">পেন্ডিং অর্ডার</div>
              <div className="text-2xl font-bold font-mono-num text-amber-400 mt-1">
                {kpis.pendingCount}
              </div>
            </div>
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5">
              <div className="text-xs text-slate-400">আজকের বিক্রি</div>
              <div className="text-2xl font-bold font-mono-num text-emerald-400 mt-1">
                {formatTaka(kpis.todaysSales)}
              </div>
            </div>
          </div>

          {/* Seed / Cleanup & CSV Backup */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white">ডেটাবেস ও ব্যাকআপ টুলস</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={seedInitialCatalog}
                  className="px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#070B14] font-bold text-xs cursor-pointer"
                >
                  {isCatalogSeeded
                    ? 'স্টুডিও ছবিসহ ১২টি নমুনা প্রোডাক্ট আপডেট করুন'
                    : '১২টি নমুনা প্রোডাক্ট ও সেটিংস ডেটাবেসে সেভ করুন'}
                </button>
                {isCatalogSeeded && products.some((p) => p.isSample) && (
                  <button
                    onClick={deleteSampleProducts}
                    className="px-4 py-2.5 rounded-lg bg-rose-950 border border-rose-800 text-rose-200 text-xs font-semibold cursor-pointer"
                  >
                    সব নমুনা (Sample) প্রোডাক্ট ডিলিট করুন
                  </button>
                )}
                <button
                  onClick={exportProductsCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  <span>প্রোডাক্ট ব্যাকআপ (Excel/CSV)</span>
                </button>
                <button
                  onClick={exportOrdersCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-medium cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  <span>অর্ডার ব্যাকআপ (Excel/CSV)</span>
                </button>
              </div>
            </div>

            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-2 text-xs text-slate-300 leading-relaxed">
              <h2 className="text-base font-bold text-white">মালিকের জন্য সহজ গাইড</h2>
              <p>১. <strong>প্রোডাক্ট যোগ করা:</strong> "প্রোডাক্ট" ট্যাবে গিয়ে "+ নতুন প্রোডাক্ট" বাটনে ক্লিক করুন, ফোন থেকেই ছবি তুলুন (অটো-কম্প্রেস হবে), দাম ও স্টক লিখে সেভ করুন।</p>
              <p>২. <strong>অর্ডার দেখা:</strong> নতুন অর্ডার এলে "অর্ডার" ট্যাবে দেখা যাবে এবং গ্রাহক WhatsApp-এও মেসেজ পাঠাতে পারবেন।</p>
              <p>৩. <strong>ডেলিভারি চার্জ ও বিকাশ/নগদ:</strong> "সেটিংস ও পেমেন্ট" ট্যাব থেকে খুলনা/সারাদেশের চার্জ এবং বিকাশ/নগদ নম্বর যেকোনো সময় বদলাতে পারবেন।</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex flex-1 gap-2.5">
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="অর্ডার নম্বর বা মোবাইল নম্বর দিয়ে খুঁজুন..."
                className="flex-1 h-11 px-3.5 rounded-lg bg-[#0C1322] border border-slate-700 text-sm text-white"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-11 px-3 rounded-lg bg-[#0C1322] border border-slate-700 text-xs text-white"
              >
                <option value="all">সব স্ট্যাটাস</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={loadOrders}
                className="h-11 px-4 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-4 h-4 ${loadingOrders ? 'animate-spin' : ''}`} />
                <span>রিফ্রেশ</span>
              </button>
              <button
                onClick={exportOrdersCsv}
                className="h-11 px-4 rounded-lg bg-[#D4AF37] text-[#070B14] font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-10 text-center text-sm text-slate-400">
              কোনো অর্ডার পাওয়া যায়নি।
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <span className="font-mono-num font-bold text-[#FDE68A] text-base">
                        #{order.orderNumber}
                      </span>
                      <span className="text-xs text-slate-400 ml-3">
                        {formatTimestamp(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(order, e.target.value as OrderStatus)
                        }
                        className="h-9 px-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-xs font-semibold text-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        onClick={() => setPrintingOrder(order)}
                        className="h-9 px-3 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>ইনভয়েস</span>
                      </button>
                      <a
                        href={buildWhatsappUrl(
                          order.phone,
                          `আসসালামু আলাইকুম ${order.customerName}, আপনার JS Moto Deco অর্ডার #${order.orderNumber} (মোট ${formatTaka(order.totalAmount)}) এর বর্তমান স্ট্যাটাস: ${order.status}`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="h-9 px-3 rounded-lg bg-[#16A34A] text-white text-xs inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>মেসেজ</span>
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-slate-400">গ্রাহক ও ঠিকানা</div>
                      <div className="font-semibold text-white text-sm mt-0.5">
                        {order.customerName}
                      </div>
                      <a
                        href={`tel:${order.phone}`}
                        className="font-mono-num text-[#FDE68A] hover:underline"
                      >
                        {order.phone}
                      </a>
                      <div className="text-slate-300 mt-1">
                        {order.address}, {order.upazila}, {order.district}
                      </div>
                    </div>

                    <div>
                      <div className="text-slate-400">অর্ডারকৃত পার্টস</div>
                      <ul className="mt-1 space-y-1 text-slate-200">
                        {order.items.map((i, idx) => (
                          <li key={idx}>
                            {i.nameBn} ({i.variant}) × {i.qty} ={' '}
                            <span className="font-mono-num">{formatTaka(i.price * i.qty)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="md:text-right space-y-1">
                      <div className="text-slate-400">বিল ও পেমেন্ট</div>
                      <div className="text-lg font-bold font-mono-num text-[#FDE68A]">
                        {formatTaka(order.totalAmount)}
                      </div>
                      <div className="text-slate-300">
                        সাবটোটাল {formatTaka(order.subtotal)} + ডেলিভারি{' '}
                        {formatTaka(order.deliveryCharge)}
                      </div>
                      <div className="text-slate-400">
                        {order.paymentMethod === 'cod'
                          ? 'Cash on Delivery'
                          : `${order.paymentMethod} · TrxID: ${order.trxId}`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <input
              type="text"
              value={prodSearch}
              onChange={(e) => setProdSearch(e.target.value)}
              placeholder="প্রোডাক্ট নাম বা SKU দিয়ে খুঁজুন..."
              className="flex-1 h-11 px-3.5 rounded-lg bg-[#0C1322] border border-slate-700 text-sm text-white"
            />
            <button
              onClick={() => setEditingProduct(null)}
              className="h-11 px-5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>নতুন প্রোডাক্ট যোগ করুন</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredProducts.map((prod) => (
              <div
                key={prod.id}
                className="bg-[#0C1322] border border-slate-800 rounded-xl p-4 flex gap-3.5 items-center"
              >
                <img
                  src={prod.images[0]}
                  alt={prod.nameEn}
                  className="w-20 h-16 rounded-lg object-cover bg-[#070B14] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {prod.nameBn}
                  </div>
                  <div className="text-xs text-slate-400 truncate">
                    {prod.nameEn} · {prod.sku}
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs font-mono-num">
                    <span className="text-[#FDE68A] font-bold">{formatTaka(prod.price)}</span>
                    <span className={prod.stock <= 0 ? 'text-rose-400' : 'text-emerald-400'}>
                      স্টক: {prod.stock}
                    </span>
                    {prod.isSample && <span className="text-slate-500">Sample</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setEditingProduct(prod)}
                    aria-label="এডিট"
                    className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 inline-flex items-center justify-center"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(prod)}
                    aria-label="ডিলিট"
                    className="w-10 h-10 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 inline-flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CATEGORIES & BRANDS TAB */}
      {activeTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-bold text-white">ক্যাটাগরি ম্যানেজমেন্ট</h2>
            <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={newCatBn}
                onChange={(e) => setNewCatBn(e.target.value)}
                placeholder="বাংলা নাম"
                className="h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
              />
              <input
                type="text"
                required
                value={newCatEn}
                onChange={(e) => setNewCatEn(e.target.value)}
                placeholder="English Name"
                className="h-10 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
              />
              <button
                type="submit"
                className="h-10 rounded-lg bg-[#D4AF37] text-[#070B14] font-bold text-xs"
              >
                + যোগ করুন
              </button>
            </form>

            <div className="space-y-2 max-h-[380px] overflow-y-auto">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-[#070B14] border border-slate-800 text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{cat.nameBn}</div>
                    <div className="text-slate-400">{cat.nameEn}</div>
                  </div>
                  <button
                    onClick={() => toggleCategoryActive(cat)}
                    className={`px-3 py-1.5 rounded font-medium ${
                      cat.active ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {cat.active ? 'Active' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-lg font-bold text-white">ব্র্যান্ড ও বাইক মডেল</h2>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-lg bg-[#070B14] border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-sm">{b.name}</span>
                    <button
                      onClick={() => {
                        setEditingBrand(b);
                        setBrandModelsInput(b.models.join(', '));
                      }}
                      className="text-xs text-[#FDE68A] hover:underline"
                    >
                      মডেল এডিট করুন
                    </button>
                  </div>
                  <div className="text-xs text-slate-400">{b.models.join(' · ')}</div>
                </div>
              ))}
            </div>

            {editingBrand && (
              <form
                onSubmit={handleSaveBrandModels}
                className="p-4 rounded-xl bg-[#101829] border border-[#D4AF37]/50 space-y-3"
              >
                <div className="text-sm font-semibold text-white">
                  {editingBrand.name} — মডেলসমূহ (কমা দিয়ে লিখুন)
                </div>
                <textarea
                  rows={2}
                  value={brandModelsInput}
                  onChange={(e) => setBrandModelsInput(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-xs text-white"
                />
                <div className="flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingBrand(null)}
                    className="px-3 py-1.5 rounded bg-slate-800 text-slate-300 text-xs"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-[#D4AF37] text-[#070B14] font-bold text-xs"
                  >
                    সেভ করুন
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 5. SETTINGS TAB */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-[#0C1322] border border-slate-800 rounded-xl p-5 sm:p-6 space-y-6"
        >
          <h2 className="text-lg font-bold text-white">দোকান, ডেলিভারি ও পেমেন্ট সেটিংস</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">খুলনার ভেতরে ডেলিভারি (৳)</label>
              <input
                type="number"
                value={settingsForm.deliveryInsideKhulna}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, deliveryInsideKhulna: Number(e.target.value) })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">খুলনার বাইরে ডেলিভারি (৳)</label>
              <input
                type="number"
                value={settingsForm.deliveryOutsideKhulna}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, deliveryOutsideKhulna: Number(e.target.value) })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">পাইকারি সর্বনিম্ন সংখ্যা</label>
              <input
                type="number"
                value={settingsForm.wholesaleMinQty}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, wholesaleMinQty: Number(e.target.value) })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">পাইকারি সর্বনিম্ন টাকা (৳)</label>
              <input
                type="number"
                value={settingsForm.wholesaleMinAmount}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, wholesaleMinAmount: Number(e.target.value) })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#070B14] border border-slate-800 space-y-4">
            <label className="flex items-center gap-2.5 text-sm font-medium text-white cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.advanceDeliveryEnabled}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, advanceDeliveryEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-[#D4AF37]"
              />
              <span>খুলনার বাইরে অর্ডারে অ্যাডভান্স ডেলিভারি চার্জ (bKash / Nagad) অপশন চালু করুন</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-300">bKash নম্বর (পার্সোনাল/মার্চেন্ট)</label>
                <input
                  type="text"
                  value={settingsForm.bkashNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, bkashNumber: e.target.value })}
                  className="w-full h-11 px-3 rounded-lg bg-[#0C1322] border border-slate-700 text-sm font-mono-num text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Nagad নম্বর</label>
                <input
                  type="text"
                  value={settingsForm.nagadNumber}
                  onChange={(e) => setSettingsForm({ ...settingsForm, nagadNumber: e.target.value })}
                  className="w-full h-11 px-3 rounded-lg bg-[#0C1322] border border-slate-700 text-sm font-mono-num text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">WhatsApp নম্বর</label>
              <input
                type="text"
                value={settingsForm.whatsappNumber}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">ফোন নম্বর</label>
              <input
                type="text"
                value={settingsForm.phoneNumber}
                onChange={(e) => setSettingsForm({ ...settingsForm, phoneNumber: e.target.value })}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">দোকানের ইমেইল (Contact Email)</label>
              <input
                type="email"
                value={settingsForm.contactEmail || ''}
                onChange={(e) => setSettingsForm({ ...settingsForm, contactEmail: e.target.value })}
                placeholder="shop@example.com"
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Facebook পেজ URL</label>
              <input
                type="text"
                value={settingsForm.facebookUrl}
                onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">দোকানের ঠিকানা (খুলনা)</label>
              <input
                type="text"
                value={settingsForm.shopAddressBn}
                onChange={(e) => setSettingsForm({ ...settingsForm, shopAddressBn: e.target.value })}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">দোকান খোলার সময়</label>
              <input
                type="text"
                value={settingsForm.openingHoursBn}
                onChange={(e) => setSettingsForm({ ...settingsForm, openingHoursBn: e.target.value })}
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">হিরো ব্যানার শিরোনাম</label>
              <input
                type="text"
                value={settingsForm.heroBannerTitleBn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroBannerTitleBn: e.target.value })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">হিরো ব্যানার সাবটাইটেল</label>
              <input
                type="text"
                value={settingsForm.heroBannerSubtitleBn}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroBannerSubtitleBn: e.target.value })
                }
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Facebook Pixel ID (ঐচ্ছিক)</label>
              <input
                type="text"
                value={settingsForm.fbPixelId}
                onChange={(e) => setSettingsForm({ ...settingsForm, fbPixelId: e.target.value })}
                placeholder="যেমন: 123456789012345"
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Google Analytics ID (ঐচ্ছিক)</label>
              <input
                type="text"
                value={settingsForm.gaMeasurementId}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gaMeasurementId: e.target.value })
                }
                placeholder="যেমন: G-XXXXXXXXXX"
                className="w-full h-11 px-3 rounded-lg bg-[#070B14] border border-slate-700 text-sm font-mono-num text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 h-12 rounded-lg bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] font-bold text-sm cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'সেভ হচ্ছে...' : 'সব সেটিংস সেভ করুন'}
          </button>
        </form>
      )}

      {editingProduct !== undefined && (
        <AdminProductModal
          product={editingProduct}
          categories={categories}
          brands={brands}
          onClose={() => setEditingProduct(undefined)}
          onSaved={refreshStoreData}
          showToast={showToast}
        />
      )}

      {printingOrder && (
        <InvoicePrintModal
          order={printingOrder}
          settings={settings}
          onClose={() => setPrintingOrder(null)}
        />
      )}
    </div>
  );
}
