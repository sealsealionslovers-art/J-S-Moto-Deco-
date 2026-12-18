import { useCallback, useEffect, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/AdminPage';
import { BrandsPage } from './pages/BrandsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import {
  AboutPage,
  ContactPage,
  DeliveryReturnPage,
  FaqPage,
  PrivacyPage,
  TermsPage,
} from './pages/InfoPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { WholesalePage } from './pages/WholesalePage';
import { updatePageSeo } from './utils/seo';

function StorefrontShell() {
  const { toastMessage } = useStore();
  const [locationState, setLocationState] = useState(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  }));
  const [whatsappContextMsg, setWhatsappContextMsg] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    const onPopState = () => {
      setLocationState({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
      });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    const [pathname, search = ''] = path.split('?');
    const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
    const fullUrl = search ? `${cleanPath}?${search}` : cleanPath;
    window.history.pushState({}, '', fullUrl);
    setLocationState({
      pathname: cleanPath,
      search: search ? `?${search}` : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const p = locationState.pathname;
    if (p.startsWith('/product/')) {
      return; // Handled inside ProductDetailPage with Product JSON-LD
    }

    const seoMap: Record<string, { title: string; description: string }> = {
      '/': {
        title: 'JS Moto Deco – সকল ধরনের বাইক পার্টস ও অ্যাক্সেসরিজ | Khulna, Bangladesh',
        description:
          'খুলনা থেকে সারাদেশে পাইকারি ও খুচরা দামে অরিজিনাল মোটরসাইকেল পার্টস ও অ্যাক্সেসরিজ। খুলনায় ১–২ কার্যদিবস ও সারাদেশে ২–৪ কার্যদিবসে ক্যাশ অন ডেলিভারি।',
      },
      '/shop': {
        title: 'সব বাইক পার্টস ও অ্যাক্সেসরিজ (Shop) – JS Moto Deco',
        description:
          'LED হেডলাইট, ফগ লাইট, হর্ন, ডিজিটাল মিটার, চেইন-স্প্রকেট, ব্রেক প্যাড ও হেলমেট কিনুন খুলনা ও সারাদেশে ক্যাশ অন ডেলিভারিতে।',
      },
      '/categories': {
        title: 'বাইক পার্টস ক্যাটাগরি সমূহ – JS Moto Deco',
        description:
          'হেডলাইট, ইন্ডিকেটর, হর্ন, মিটার, সুইচ, মিরর, ইঞ্জিন পার্টস, ব্রেক প্যাড ও হেলমেট ক্যাটাগরি অনুযায়ী দেখুন।',
      },
      '/brands': {
        title: 'ব্র্যান্ড ও বাইক মডেল অনুযায়ী পার্টস খুঁজুন – JS Moto Deco',
        description:
          'Yamaha, Honda, Suzuki, Bajaj, TVS, Hero, KTM, Lifan ও Royal Enfield বাইকের ম্যাচিং স্পেয়ার পার্টস খুঁজুন।',
      },
      '/wholesale': {
        title: 'পাইকারি বাইক পার্টস (Wholesale) – JS Moto Deco খুলনা',
        description:
          'দোকান, গ্যারেজ ও সার্ভিস সেন্টারের জন্য খুলনা থেকে সারাদেশে পাইকারি মূল্যে বাইক পার্টস ও অ্যাক্সেসরিজ সরবরাহ।',
      },
      '/checkout': {
        title: 'ক্যাশ অন ডেলিভারি চেকআউট – JS Moto Deco',
        description:
          'লগইন ছাড়াই ১ মিনিটে আপনার বাইক পার্টস অর্ডার কনফার্ম করুন। ৬৪ জেলায় ক্যাশ অন ডেলিভারি।',
      },
      '/cart': {
        title: 'শপিং কার্ট ও চেকআউট – JS Moto Deco',
        description:
          'আপনার নির্বাচিত বাইক পার্টস রিভিউ করে সহজেই ক্যাশ অন ডেলিভারি অর্ডার করুন।',
      },
      '/track-order': {
        title: 'অর্ডার ট্র্যাক করুন – JS Moto Deco',
        description:
          'আপনার JSM অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে কুরিয়ার ডেলিভারির বর্তমান স্ট্যাটাস দেখুন।',
      },
      '/about': {
        title: 'আমাদের সম্পর্কে (About Us) – JS Moto Deco',
        description:
          'JS Moto Deco খুলনার একটি বিশ্বস্ত মোটরসাইকেল পার্টস ও অ্যাক্সেসরিজ শোরুম এবং অনলাইন স্টোর।',
      },
      '/contact': {
        title: 'যোগাযোগ ও ঠিকানা (খুলনা) – JS Moto Deco',
        description:
          'খুলনা ঠিকানা, খোলার সময়, ফোন নম্বর 01840-955009, ইমেইল ও WhatsApp-এ সরাসরি যোগাযোগ করুন।',
      },
      '/delivery-return': {
        title: 'ডেলিভারি ও রিটার্ন নীতিমালা – JS Moto Deco',
        description:
          'খুলনায় ১–২ কার্যদিবস (৳ ৬০) ও সারাদেশে ২–৪ কার্যদিবস (৳ ১২০) ডেলিভারি, কুরিয়ার পার্টনার, রিটার্ন ও রিফান্ড শর্তাবলী।',
      },
      '/faq': {
        title: 'সাধারণ জিজ্ঞাসা (FAQ) – JS Moto Deco',
        description:
          'বাইক পার্টস অর্ডার, ক্যাশ অন ডেলিভারি, কুরিয়ার, ওয়ারেন্টি ও পাইকারি কেনাকাটা সংক্রান্ত সাধারণ প্রশ্নের উত্তর।',
      },
      '/privacy': {
        title: 'প্রাইভেসি পলিসি (Privacy Policy) – JS Moto Deco',
        description: 'JS Moto Deco গ্রাহকের ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার ও সুরক্ষা নীতিমালা।',
      },
      '/terms': {
        title: 'ব্যবহারের শর্তাবলী (Terms & Conditions) – JS Moto Deco',
        description: 'JS Moto Deco ওয়েবসাইট থেকে পণ্য অর্ডার, ডেলিভারি ও ওয়ারেন্টির শর্তাবলী।',
      },
      '/admin': {
        title: 'অ্যাডমিন ড্যাশবোর্ড – JS Moto Deco',
        description: 'JS Moto Deco স্টোর ম্যানেজমেন্ট প্যানেল।',
      },
    };

    if (p.startsWith('/order-confirmed/')) {
      updatePageSeo({
        title: 'অর্ডার কনফার্মড – JS Moto Deco',
        description: 'আপনার বাইক পার্টস অর্ডার সফলভাবে গৃহীত হয়েছে।',
        path: p,
      });
      return;
    }

    const match = seoMap[p === '' ? '/' : p];
    if (match) {
      updatePageSeo({
        title: match.title,
        description: match.description,
        path: p === '' ? '/' : p,
      });
    } else {
      updatePageSeo({
        title: '৪০৪ — পেজটি পাওয়া যায়নি – JS Moto Deco',
        description: 'অনুসন্ধানকৃত পেজটি পাওয়া যায়নি। JS Moto Deco হোমপেজ বা সব পার্টস পেজ দেখুন।',
        path: p,
      });
    }
  }, [locationState.pathname]);

  const renderPage = () => {
    const p = locationState.pathname;
    if (p === '/' || p === '') {
      return <HomePage onNavigate={navigate} />;
    }
    if (p === '/shop') {
      return <ShopPage queryString={locationState.search} onNavigate={navigate} />;
    }
    if (p.startsWith('/product/')) {
      const slug = decodeURIComponent(p.replace('/product/', '').replace(/\/$/, ''));
      return (
        <ProductDetailPage
          slug={slug}
          onNavigate={navigate}
          onSetWhatsappContext={setWhatsappContextMsg}
        />
      );
    }
    if (p === '/categories') {
      return <CategoriesPage onNavigate={navigate} />;
    }
    if (p === '/brands') {
      return <BrandsPage onNavigate={navigate} />;
    }
    if (p === '/wholesale') {
      return <WholesalePage />;
    }
    if (p === '/checkout' || p === '/cart') {
      return <CheckoutPage onNavigate={navigate} />;
    }
    if (p.startsWith('/order-confirmed/')) {
      const orderNum = decodeURIComponent(p.replace('/order-confirmed/', ''));
      return <OrderConfirmedPage orderNumber={orderNum} onNavigate={navigate} />;
    }
    if (p === '/track-order') {
      return <TrackOrderPage />;
    }
    if (p === '/about') return <AboutPage />;
    if (p === '/contact') return <ContactPage />;
    if (p === '/delivery-return') return <DeliveryReturnPage />;
    if (p === '/faq') return <FaqPage />;
    if (p === '/privacy') return <PrivacyPage />;
    if (p === '/terms') return <TermsPage />;
    if (p === '/admin') return <AdminPage />;

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100 overflow-x-hidden">
      <Header currentPath={locationState.pathname} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
      <CartDrawer onNavigate={navigate} />
      <FloatingWhatsApp customMessage={whatsappContextMsg} />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-lg bg-[#0F172A] border border-[#D4AF37]/60 text-sm text-[#FDE68A] font-medium shadow-xl no-print"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
