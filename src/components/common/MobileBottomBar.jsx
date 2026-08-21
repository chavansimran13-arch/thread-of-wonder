import React from 'react';
import { Home, Grid, Search, Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

export default function MobileBottomBar({ currentTab, setCurrentTab, onOpenSearch }) {
  const { totalItemCount, setIsCartOpen } = useCart();
  const { wishlist, setIsWishlistOpen } = useWishlist();

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      action: () => {
        setCurrentTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'shop',
      label: 'Products',
      icon: Grid,
      action: () => {
        setCurrentTab('shop');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    {
      id: 'search',
      label: 'Search',
      icon: Search,
      action: onOpenSearch
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: Heart,
      badge: wishlist.length > 0 ? wishlist.length : null,
      action: () => setIsWishlistOpen(true)
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingBag,
      badge: totalItemCount > 0 ? totalItemCount : null,
      action: () => setIsCartOpen(true)
    }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#FBF8F3]/95 backdrop-blur-xl border-t border-[#FEBBCC]/40 shadow-[0_-4px_20px_rgba(92,64,51,0.08)] px-2 py-1.5 transition-all duration-300">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = (item.id === 'home' && currentTab === 'home') ||
                           (item.id === 'shop' && currentTab === 'shop');

          return (
            <button
              key={item.id}
              onClick={item.action}
              className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-[#D66A8A] font-bold scale-105'
                  : 'text-[#7A6965] hover:text-[#D66A8A]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 bg-[#D66A8A] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-0.5 font-medium tracking-tight">
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 bg-[#D66A8A] rounded-full mt-0.5" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
