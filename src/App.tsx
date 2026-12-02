import { useCallback, useEffect, useState } from 'react';
import { Cake, CakeCategory, CakeSize, CartItem, PageRoute, QualityTier, Review } from './types';
import { fetchCakes, fetchReviews } from './services/firestoreService';
import { SEED_CAKES, SEED_REVIEWS } from './data/seedCatalog';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CakesGalleryPage from './pages/CakesGalleryPage';
import CakeDetailPage from './pages/CakeDetailPage';
import CartPage from './pages/CartPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const CART_STORAGE_KEY = 'eldo_cakes_cart_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [cakes, setCakes] = useState<Cake[]>(SEED_CAKES);
  const [seededInDb, setSeededInDb] = useState(false);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [selectedCake, setSelectedCake] = useState<Cake>(SEED_CAKES[0]);
  const [galleryCategory, setGalleryCategory] = useState<CakeCategory | 'All'>('All');
  const [galleryTier, setGalleryTier] = useState<QualityTier | 'All'>('All');
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);

  const loadCatalog = useCallback(async () => {
    try {
      const [{ cakes: loadedCakes, seededInDb: inDb }, loadedReviews] = await Promise.all([
        fetchCakes(),
        fetchReviews(),
      ]);
      setCakes(loadedCakes);
      setSeededInDb(inDb);
      setReviews(loadedReviews);
      setSelectedCake((prev) => loadedCakes.find((c) => c.id === prev.id) ?? loadedCakes[0]);
    } catch {
      // Fallback already populated with SEED_CAKES
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  const navigateTo = (page: PageRoute) => {
    if (page === 'cakes') {
      setGalleryCategory('All');
      setGalleryTier('All');
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseTier = (tier: QualityTier) => {
    setGalleryCategory('All');
    setGalleryTier(tier);
    setCurrentPage('cakes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCake = (cake: Cake) => {
    setSelectedCake(cake);
    setCurrentPage('cake-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (cake: Cake, size: CakeSize, quantity: number) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.cakeId === cake.id && item.sizeLabel === size.label
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: Math.min(50, item.quantity + quantity) } : item
        );
      }
      return [
        ...prev,
        {
          cakeId: cake.id,
          cakeName: cake.name,
          imageUrl: cake.imageUrl,
          tier: cake.tier,
          category: cake.category,
          sizeLabel: size.label,
          unitPrice: size.price,
          quantity,
        },
      ];
    });
  };

  const handleQuickAdd = (cake: Cake) => {
    const defaultSize = cake.sizes[0];
    if (defaultSize) {
      handleAddToCart(cake, defaultSize, 1);
    }
  };

  const handleUpdateQty = (cakeId: string, sizeLabel: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cakeId === cakeId && item.sizeLabel === sizeLabel
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cakeId: string, sizeLabel: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.cakeId === cakeId && item.sizeLabel === sizeLabel))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FFF8F0] text-[#3E2723]">
        <Navbar currentPage={currentPage} cartCount={cartCount} onNavigate={navigateTo} />

        <main className="flex-1">
          {currentPage === 'home' && (
            <HomePage
              cakes={cakes}
              reviews={reviews}
              onNavigate={navigateTo}
              onBrowseTier={handleBrowseTier}
              onSelectCake={handleSelectCake}
              onQuickAdd={handleQuickAdd}
            />
          )}

          {currentPage === 'cakes' && (
            <CakesGalleryPage
              key={`${galleryCategory}-${galleryTier}`}
              cakes={cakes}
              reviews={reviews}
              initialCategory={galleryCategory}
              initialTier={galleryTier}
              onSelectCake={handleSelectCake}
              onQuickAdd={handleQuickAdd}
            />
          )}

          {currentPage === 'cake-detail' && (
            <CakeDetailPage
              key={selectedCake.id}
              cake={selectedCake}
              reviews={reviews}
              onBack={() => setCurrentPage('cakes')}
              onAddToCart={handleAddToCart}
              onReviewAdded={(rev) => setReviews((prev) => [rev, ...prev])}
            />
          )}

          {currentPage === 'cart' && (
            <CartPage
              cart={cart}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={() => setCart([])}
              onNavigate={navigateTo}
            />
          )}

          {currentPage === 'about' && <AboutPage onNavigate={navigateTo} />}

          {currentPage === 'contact' && <ContactPage />}

          {currentPage === 'admin' && (
            <AdminDashboardPage
              cakes={cakes}
              seededInDb={seededInDb}
              onRefreshCatalog={loadCatalog}
            />
          )}
        </main>

        <Footer onNavigate={navigateTo} />
      </div>
    </ErrorBoundary>
  );
}
