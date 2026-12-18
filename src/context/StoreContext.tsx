import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  BRAND_ASSETS,
  DEFAULT_BRANDS,
  DEFAULT_CATEGORIES,
  DEFAULT_STORE_SETTINGS,
  SAMPLE_PRODUCTS,
} from '../data/seedData';
import { Brand, CartItem, Category, Product, Review, StoreSettings } from '../types/store';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  settings: StoreSettings;
  reviews: Review[];
  loading: boolean;
  isCatalogSeeded: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, variant: string, qty?: number) => void;
  updateCartQty: (productId: string, variant: string, qty: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  refreshStoreData: () => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
  deleteSampleProducts: () => Promise<number>;
  loginAdminWithGoogle: () => Promise<void>;
  loginAdminWithEmail: (email: string, password: string) => Promise<void>;
  sendAdminVerificationEmail: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'jsmotodeco_cart_v1';

function normalizeLegacyProductImages(p: Product): Product {
  if (!Array.isArray(p.images)) return p;
  const fixedImages = p.images.map((img) => {
    if (img.includes('prod_digital_meter_1797563859230')) {
      return p.slug === 'cnc-side-mirror' || p.categorySlug === 'mirror'
        ? BRAND_ASSETS.cncMirror
        : BRAND_ASSETS.digitalMeter;
    }
    if (img.includes('prod_brake_pad_1797564734821')) {
      return BRAND_ASSETS.brakePad;
    }
    if (img.includes('prod_filter_spark_1797564734787')) {
      return p.slug === 'iridium-spark-plug' || p.nameEn.toLowerCase().includes('spark')
        ? BRAND_ASSETS.sparkPlug
        : BRAND_ASSETS.airFilter;
    }
    if (img.includes('prod_sport_helmet_1797563854151')) {
      return BRAND_ASSETS.helmet;
    }
    return img;
  });
  return { ...p, images: fixedImages };
}

function sanitizeLoadedSettings(raw: Partial<StoreSettings>): StoreSettings {
  const merged: StoreSettings = {
    ...DEFAULT_STORE_SETTINGS,
    ...raw,
  };
  if (merged.shopAddressBn.includes('অ্যাডমিন')) {
    merged.shopAddressBn = DEFAULT_STORE_SETTINGS.shopAddressBn;
  }
  if (merged.openingHoursBn.includes('অ্যাডমিন')) {
    merged.openingHoursBn = DEFAULT_STORE_SETTINGS.openingHoursBn;
  }
  if (merged.bkashNumber.includes('অ্যাডমিন')) {
    merged.bkashNumber = '';
  }
  if (merged.nagadNumber.includes('অ্যাডমিন')) {
    merged.nagadNumber = '';
  }
  if (!merged.contactEmail || !merged.contactEmail.trim()) {
    merged.contactEmail = DEFAULT_STORE_SETTINGS.contactEmail;
  }
  return merged;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [brands, setBrands] = useState<Brand[]>(DEFAULT_BRANDS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [loading, setLoading] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      if (u.email === BOOTSTRAPPED_ADMIN_EMAIL && u.emailVerified) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', u.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshStoreData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodSnap, catSnap, brandSnap, settingsSnap, revSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), orderBy('salesCount', 'desc'), limit(100))),
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(50))),
        getDocs(query(collection(db, 'brands'), orderBy('sortOrder', 'asc'), limit(50))),
        getDoc(doc(db, 'settings', 'storefront')),
        getDocs(query(collection(db, 'reviews'), limit(30))),
      ]);

      if (!prodSnap.empty) {
        const loadedProds: Product[] = prodSnap.docs.map((d) =>
          normalizeLegacyProductImages({
            id: d.id,
            ...(d.data() as Omit<Product, 'id'>),
          })
        );
        setProducts(loadedProds);
        setIsCatalogSeeded(true);
      } else {
        setProducts(SAMPLE_PRODUCTS);
        setIsCatalogSeeded(false);
      }

      if (!catSnap.empty) {
        setCategories(
          catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }))
        );
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }

      if (!brandSnap.empty) {
        setBrands(
          brandSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Brand, 'id'>) }))
        );
      } else {
        setBrands(DEFAULT_BRANDS);
      }

      if (settingsSnap.exists()) {
        setSettings(sanitizeLoadedSettings(settingsSnap.data() as Partial<StoreSettings>));
      } else {
        setSettings(DEFAULT_STORE_SETTINGS);
      }

      if (!revSnap.empty) {
        setReviews(
          revSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Review, 'id'>) }))
            .filter((r) => !r.isSample)
        );
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error('Store data load error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  // Inject optional GA4 from Admin settings
  useEffect(() => {
    if (settings.gaMeasurementId && /^G-[A-Z0-9]+$/i.test(settings.gaMeasurementId.trim())) {
      const id = settings.gaMeasurementId.trim();
      if (!document.getElementById('jsmoto-ga-script')) {
        const s = document.createElement('script');
        s.id = 'jsmoto-ga-script';
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
        document.head.appendChild(s);

        const inline = document.createElement('script');
        inline.id = 'jsmoto-ga-inline';
        inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${id}');`;
        document.head.appendChild(inline);
      }
    }
  }, [settings.gaMeasurementId]);

  const seedInitialCatalog = useCallback(async () => {
    if (!isAdmin) {
      throw new Error('অ্যাডমিন লগইন প্রয়োজন।');
    }
    try {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      for (const cat of DEFAULT_CATEGORIES) {
        const { id, ...rest } = cat;
        batch.set(doc(db, 'categories', id), { ...rest, createdAt: now, updatedAt: now });
      }
      for (const brand of DEFAULT_BRANDS) {
        const { id, ...rest } = brand;
        batch.set(doc(db, 'brands', id), { ...rest, createdAt: now, updatedAt: now });
      }
      for (const prod of SAMPLE_PRODUCTS) {
        const { id, ...rest } = prod;
        batch.set(doc(db, 'products', id), { ...rest, createdAt: now, updatedAt: now });
      }
      batch.set(doc(db, 'settings', 'storefront'), { ...DEFAULT_STORE_SETTINGS, updatedAt: now });

      await batch.commit();
      await refreshStoreData();
      showToast('১২টি প্রোডাক্ট, ক্যাটাগরি ও সেটিংস ডেটাবেসে সেভ হয়েছে!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isAdmin, refreshStoreData, showToast]);

  const deleteSampleProducts = useCallback(async (): Promise<number> => {
    if (!isAdmin) throw new Error('অ্যাডমিন লগইন প্রয়োজন।');
    const samples = products.filter((p) => p.isSample);
    if (samples.length === 0) return 0;
    try {
      const batch = writeBatch(db);
      for (const p of samples) {
        batch.delete(doc(db, 'products', p.id));
      }
      await batch.commit();
      await refreshStoreData();
      showToast(`${samples.length}টি স্টার্টার প্রোডাক্ট ডিলিট করা হয়েছে।`);
      return samples.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products');
    }
  }, [isAdmin, products, refreshStoreData, showToast]);

  const addToCart = useCallback(
    (product: Product, variant: string, qty = 1) => {
      if (product.stock <= 0) {
        showToast('দুঃখিত, এই প্রোডাক্টটি বর্তমানে স্টকে নেই।');
        return;
      }
      const chosenVariant = variant || product.variants[0] || 'Standard';
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.product.id === product.id && item.variant === chosenVariant
        );
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[idx].qty + qty);
          updated[idx] = { ...updated[idx], product, qty: nextQty };
          return updated;
        }
        return [...prev, { product, variant: chosenVariant, qty: Math.min(product.stock, qty) }];
      });
      showToast(`${product.nameBn} কার্টে যোগ হয়েছে`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, variant: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId && item.variant === variant) {
            return { ...item, qty: Math.min(item.product.stock, Math.max(0, qty)) };
          }
          return item;
        })
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.product.id === productId && item.variant === variant))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const loginAdminWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const loginAdminWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const sendAdminVerificationEmail = useCallback(async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
      showToast('ভেরিফিকেশন লিংক আপনার ইমেইলে পাঠানো হয়েছে!');
    }
  }, [showToast]);

  const logoutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        brands,
        settings,
        reviews,
        loading,
        isCatalogSeeded,
        authReady,
        user,
        isAdmin,
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        refreshStoreData,
        seedInitialCatalog,
        deleteSampleProducts,
        loginAdminWithGoogle,
        loginAdminWithEmail,
        sendAdminVerificationEmail,
        logoutAdmin,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
