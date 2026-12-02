import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { Cake, CakeCategory, CakeSize, CartItem, PageRoute, QualityTier, Review } from './types';
import { fetchCakes, fetchReviews } from './services/firestoreService';
import { SEED_CAKES, SEED_REVIEWS } from './data/seedCatalog';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthForm from './components/AuthForm';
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
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCurrentUser(u));
    return () => unsub();
  }, []);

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

        <Footer onNavigate={navigateTo} onOpenAuth={() => setAuthModalOpen(true)} />

        {authModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-[#3E2723]/50 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Account sign in"
          >
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#3E2723]/10 shadow-xl relative">
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                aria-label="Close sign in dialog"
                className="absolute top-4 right-4 p-2 rounded-xl text-[#6D4C41] hover:bg-[#FFF8F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {currentUser ? (
                <div className="text-center space-y-4 py-2">
                  <h2 className="font-display text-3xl text-[#E91E63]">Signed In</h2>
                  <p className="text-sm text-[#6D4C41]">
                    Logged in as <strong className="text-[#3E2723]">{currentUser.email}</strong>
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthModalOpen(false);
                        navigateTo('cart');
                      }}
                      className="btn-gradient px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
                    >
                      View Orders &amp; Bag
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await signOut(auth);
                        setAuthModalOpen(false);
                      }}
                      className="px-5 py-2.5 rounded-xl text-sm font-semibold border border-[#3E2723]/15 hover:border-[#E91E63] cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <AuthForm onSuccess={() => setAuthModalOpen(false)} />
              )}
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
