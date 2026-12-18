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
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { WholesalePage } from './pages/WholesalePage';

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
    if (!locationState.pathname.startsWith('/product/')) {
      document.title =
        'JS Moto Deco – সকল ধরনের বাইক পার্টস ও অ্যাক্সেসরিজ | Khulna, Bangladesh';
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

    return <HomePage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100">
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
