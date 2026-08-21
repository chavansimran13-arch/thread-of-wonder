import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

import AnimatedYarnLoader from './components/common/AnimatedYarnLoader';
import AnnouncementBar from './components/common/AnnouncementBar';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import MobileBottomBar from './components/common/MobileBottomBar';
import SearchModal from './components/common/SearchModal';
import AuthModal from './components/common/AuthModal';
import AdminDashboardModal from './components/admin/AdminDashboardModal';
import UserProfileModal from './components/profile/UserProfileModal';

import HeroSection from './components/home/HeroSection';
import CategoryGrid from './components/home/CategoryGrid';
import ArtistStorySection from './components/home/ArtistStorySection';

import Shop from './components/products/Shop';
import ProductDetailModal from './components/products/ProductDetailModal';
import CustomOrderStudio from './components/custom-order/CustomOrderStudio';
import WallOfLoveGrid from './components/gallery/WallOfLoveGrid';
import ContactPage from './components/pages/ContactPage';

import CartDrawer from './components/shopping/CartDrawer';
import WishlistDrawer from './components/shopping/WishlistDrawer';
import CheckoutModal from './components/payment/CheckoutModal';
import OrderTrackerModal from './components/tracking/OrderTrackerModal';
import PolicyModal from './components/pages/PolicyModal';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState('home');
  const [selectedShopCategory, setSelectedShopCategory] = useState('all');
  
  // Modals & Drawers
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activePolicyType, setActivePolicyType] = useState(null);

  const [adminProductToEdit, setAdminProductToEdit] = useState(null);

  const handleSelectCategory = (catId) => {
    setSelectedShopCategory(catId);
    setCurrentTab('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditProductFromStore = (product) => {
    setAdminProductToEdit(product);
    setIsAdminOpen(true);
  };

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <div className="min-h-screen bg-[#FFFDF9] text-[#3A2E2B] selection:bg-[#FEBBCC] selection:text-[#3A2E2B]">
            
            {/* 1. Animated Yarn Thread & Quotes Loader */}
            <AnimatePresence>
              {isLoading && <AnimatedYarnLoader onFinish={() => setIsLoading(false)} />}
            </AnimatePresence>

            {!isLoading && (
              <div className="flex flex-col min-h-screen">
                
                {/* 2. Top Banner & Navigation Header */}
                <AnnouncementBar />
                <Header
                  currentTab={currentTab}
                  setCurrentTab={(tab) => {
                    setCurrentTab(tab);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenSearch={() => setIsSearchOpen(true)}
                  onOpenTracker={() => setIsTrackerOpen(true)}
                  onOpenAuth={() => setIsAuthOpen(true)}
                  onOpenAdmin={() => {
                    setAdminProductToEdit(null);
                    setIsAdminOpen(true);
                  }}
                  onOpenProfile={() => setIsProfileOpen(true)}
                />

              {/* 3. Main Page Content View */}
              <main className="flex-1 pb-16 md:pb-0">
                {currentTab === 'home' && (
                  <>
                    <HeroSection
                      onExploreShop={() => handleSelectCategory('all')}
                      onRequestCustom={() => setCurrentTab('custom-orders')}
                    />
                    <CategoryGrid onSelectCategory={handleSelectCategory} />
                    <ArtistStorySection onRequestCustom={() => setCurrentTab('custom-orders')} />
                    <Shop
                      initialCategory="all"
                      onQuickView={(prod) => setQuickViewProduct(prod)}
                      onEditProduct={handleEditProductFromStore}
                    />
                  </>
                )}

                {currentTab === 'shop' && (
                  <Shop
                    initialCategory={selectedShopCategory}
                    onQuickView={(prod) => setQuickViewProduct(prod)}
                    onEditProduct={handleEditProductFromStore}
                  />
                )}

                {currentTab === 'custom-orders' && <CustomOrderStudio />}

                {currentTab === 'gallery' && <WallOfLoveGrid />}

                {currentTab === 'about' && (
                  <div className="py-8">
                    <ArtistStorySection onRequestCustom={() => setCurrentTab('custom-orders')} />
                  </div>
                )}

                {currentTab === 'contact' && <ContactPage />}
              </main>

              {/* 4. Footer */}
              <Footer
                onOpenTab={(tab) => {
                  setCurrentTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPolicy={(policy) => setActivePolicyType(policy)}
                onOpenAdmin={() => {
                  setAdminProductToEdit(null);
                  setIsAdminOpen(true);
                }}
              />

              {/* 5. Mobile Sticky Bottom Bar */}
              <MobileBottomBar
                currentTab={currentTab}
                setCurrentTab={(tab) => {
                  setCurrentTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenSearch={() => setIsSearchOpen(true)}
              />

              {/* 6. Floating WhatsApp Button (Knotscape Mobile Quick Support) */}
              <a
                href="https://wa.me/919876543210?text=Hi%20Threads%20Of%20Wonder!%20I%20have%20an%20inquiry%20about%20custom%20crochet."
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-20 right-4 z-40 p-3 bg-[#25D366] text-white rounded-full shadow-lg hover:scale-110 active:scale-95 transition-all flex items-center justify-center md:bottom-6"
                title="Chat on WhatsApp"
              >
                <span className="text-xl">💬</span>
              </a>

              {/* 5. Modals & Drawers */}
              <CartDrawer onProceedCheckout={() => setIsCheckoutOpen(true)} />
              <WishlistDrawer />
              
              <ProductDetailModal
                product={quickViewProduct}
                onClose={() => setQuickViewProduct(null)}
                onEditProduct={handleEditProductFromStore}
              />

              <SearchModal
                isOpen={isSearchOpen}
                onClose={() => setIsSearchOpen(false)}
                onSelectProduct={(prod) => setQuickViewProduct(prod)}
              />

              <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
              />

              <OrderTrackerModal
                isOpen={isTrackerOpen}
                onClose={() => setIsTrackerOpen(false)}
              />

              <PolicyModal
                type={activePolicyType}
                onClose={() => setActivePolicyType(null)}
              />

              <AuthModal
                isOpen={isAuthOpen}
                onClose={() => setIsAuthOpen(false)}
              />

              <AdminDashboardModal
                isOpen={isAdminOpen}
                onClose={() => {
                  setIsAdminOpen(false);
                  setAdminProductToEdit(null);
                }}
                initialProductToEdit={adminProductToEdit}
                initialTab={adminProductToEdit ? 'products' : 'orders'}
              />

              <UserProfileModal
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
                onOpenTracker={() => setIsTrackerOpen(true)}
              />

            </div>
          )}

        </div>
      </WishlistProvider>
    </CartProvider>
    </AuthProvider>
  );
}
