import React, { useState } from 'react';
import { Search, Heart, ShoppingBag, Menu, X, Sparkles, Truck, User, LogOut } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export default function Header({ currentTab, setCurrentTab, onOpenSearch, onOpenTracker, onOpenAuth, onOpenAdmin, onOpenProfile }) {
  const { user, signOut, isAdmin } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const { totalItemCount, setIsCartOpen } = useCart();
  const { wishlist, setIsWishlistOpen } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'shop', label: 'Products' },
    { id: 'custom-orders', label: 'Custom Orders', badge: 'Popular' },
    { id: 'gallery', label: 'Wall of Love' },
    { id: 'about', label: 'About Artist' },
    { id: 'contact', label: 'Contact Us' }
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FFFDF9]/90 backdrop-blur-md border-b border-[#FEBBCC]/30 shadow-xs transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            
            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#3A2E2B] hover:text-[#D66A8A] focus:outline-hidden cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

            {/* Logo & Brand Name */}
            <div className="flex-1 lg:flex-none text-center lg:text-left cursor-pointer" onClick={() => setCurrentTab('home')}>
              <div className="inline-flex items-center space-x-2">
                <span className="text-2xl sm:text-3xl animate-spin-slow">🧶</span>
                <div className="flex flex-col">
                  <span className="text-xl sm:text-2xl font-serif font-bold text-[#3A2E2B] tracking-tight">
                    Threads Of Wonder
                  </span>
                  <span className="text-xs sm:text-sm font-script text-[#D66A8A] -mt-1 font-semibold">
                    handmade with love ♡
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-8">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => setCurrentTab(link.id)}
                  className={`relative py-1 text-sm font-medium transition-colors duration-200 ${
                    currentTab === link.id
                      ? 'text-[#D66A8A] font-semibold'
                      : 'text-[#5C4033] hover:text-[#D66A8A]'
                  }`}
                >
                  {link.label}
                  {link.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full">
                      {link.badge}
                    </span>
                  )}
                  {currentTab === link.id && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D66A8A] rounded-full" />
                  )}
                </button>
              ))}
            </nav>

            {/* Action Icons */}
            <div className="flex items-center space-x-3 sm:space-x-5">
              {/* Live Search Button */}
              <button
                onClick={onOpenSearch}
                className="p-2 text-[#5C4033] hover:text-[#D66A8A] transition-colors rounded-full hover:bg-[#FFEECC]/50"
                title="Search products"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* User Account / Auth Button */}
              <div className="relative">
                {user ? (
                  <div>
                    <button
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      className="flex items-center space-x-1.5 p-1.5 text-[#5C4033] hover:text-[#D66A8A] transition-colors rounded-full hover:bg-[#FFEECC]/50 border border-[#FEBBCC]/60"
                      title={user.user_metadata?.full_name || user.email}
                    >
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#FEBBCC] to-[#D66A8A] text-white flex items-center justify-center text-xs font-bold shadow-xs">
                        {(user.user_metadata?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                    </button>

                    {userDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-52 bg-[#FFFDF9] border border-[#FEBBCC]/40 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                        <div className="px-4 py-2 border-b border-[#FEBBCC]/20">
                          <p className="text-xs font-bold text-[#3A2E2B] truncate">
                            {user.user_metadata?.full_name || 'Valued Artisan Customer'}
                          </p>
                          <p className="text-[11px] text-[#8C7A75] truncate">{user.email}</p>
                        </div>
                        <button
                          onClick={() => {
                            if (onOpenProfile) onOpenProfile();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-bold text-[#3A2E2B] hover:bg-[#FFF5F7] flex items-center gap-2"
                        >
                          <User size={14} className="text-[#D66A8A]" /> My Account & Orders
                        </button>
                        <button
                          onClick={() => {
                            onOpenTracker();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-[#7A6965] hover:bg-[#FFF5F7] flex items-center gap-2"
                        >
                          <Truck size={14} className="text-[#D66A8A]" /> Track Existing Order
                        </button>
                        {isAdmin && onOpenAdmin && (
                          <button
                            onClick={() => {
                              onOpenAdmin();
                              setUserDropdownOpen(false);
                            }}
                            className="w-full text-left px-4 py-2 text-xs font-bold text-[#D96B84] hover:bg-[#FFF5F7] flex items-center gap-2"
                          >
                            🛡️ Artisan Portal
                          </button>
                        )}
                        <button
                          onClick={() => {
                            signOut();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={onOpenAuth}
                    className="p-2 text-[#5C4033] hover:text-[#D66A8A] transition-colors rounded-full hover:bg-[#FFEECC]/50"
                    title="Sign In / Register"
                  >
                    <User className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Order Tracker Trigger */}
              <button
                onClick={onOpenTracker}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FFEECC] text-[#3A2E2B] rounded-full hover:bg-[#FFDDCC] transition-all border border-[#FEBBCC]/40"
                title="Track Order"
              >
                <Truck className="w-3.5 h-3.5 text-[#D66A8A]" />
                <span>Track Order</span>
              </button>

              {/* Wishlist Button */}
              <button
                onClick={() => setIsWishlistOpen(true)}
                className="relative p-2 text-[#5C4033] hover:text-[#D66A8A] transition-colors rounded-full hover:bg-[#FFEECC]/50"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-[#D66A8A] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-[#FEBBCC] to-[#D66A8A] text-[#3A2E2B] rounded-full shadow-xs hover:shadow-md hover:scale-105 transition-all"
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span className="text-xs font-bold hidden sm:inline text-white">Bag</span>
                {totalItemCount > 0 && (
                  <span className="w-5 h-5 bg-[#3A2E2B] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {totalItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay & Slide-out Menu - Rendered at root to escape sticky backdrop-blur context */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Container */}
          <div className="relative w-4/5 max-w-sm bg-[#FBF8F3] h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-300 z-50">
            {/* Drawer Top Header */}
            <div>
              <div className="p-5 border-b border-[#FEBBCC]/30 flex items-center justify-between bg-[#FFEECC]/40">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">🧶</span>
                  <div>
                    <span className="font-heading-knotscape text-lg font-bold text-[#3A2E2B] block leading-tight">
                      Threads Of Wonder
                    </span>
                    <span className="text-xs font-handlee text-[#D66A8A]">handmade with love ♡</span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-full hover:bg-[#FEBBCC]/30 text-[#3A2E2B] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Search Bar inside Drawer */}
              <div className="p-4 border-b border-[#FEBBCC]/20">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="w-full flex items-center space-x-2 px-4 py-2.5 bg-[#FFFDF9] border border-[#FEBBCC]/50 rounded-2xl text-xs text-[#7A6965] shadow-xs"
                >
                  <Search className="w-4 h-4 text-[#D66A8A]" />
                  <span>Search flower bouquets, plushies...</span>
                </button>
              </div>

              {/* Menu Links List */}
              <div className="p-4 space-y-1.5">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => {
                      setCurrentTab(link.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between w-full text-left py-3 px-4 rounded-2xl text-sm font-semibold transition-all ${
                      currentTab === link.id
                        ? 'bg-[#FFEECC] text-[#D66A8A] shadow-xs'
                        : 'text-[#3A2E2B] hover:bg-[#F5EBE6]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#D66A8A] text-white rounded-full">
                        {link.badge}
                      </span>
                    )}
                  </button>
                ))}

                {/* Track Order Drawer Action */}
                <button
                  onClick={() => {
                    onOpenTracker();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-3 w-full text-left py-3 px-4 bg-[#E8F0EA] text-[#38583B] rounded-2xl text-sm font-bold mt-3 shadow-xs border border-[#38583B]/20"
                >
                  <Truck className="w-4 h-4 text-[#38583B]" />
                  <span>Track Existing Order</span>
                </button>
              </div>
            </div>

            {/* Drawer Bottom Footer & WhatsApp Quick Chat */}
            <div className="p-4 border-t border-[#FEBBCC]/30 bg-[#FFFDF9] space-y-3">
              <a
                href="https://wa.me/919876543210?text=Hi%20Threads%20Of%20Wonder!%20I%20have%20an%20inquiry%20about%20custom%20crochet."
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 w-full py-3 bg-[#25D366] text-white rounded-2xl font-bold text-xs shadow-md hover:opacity-90 transition-opacity"
              >
                <span className="text-base">💬</span>
                <span>Chat with us on WhatsApp</span>
              </a>

              <p className="text-[11px] text-center text-[#7A6965] font-handlee">
                ✨ Stitched loop by loop with pure milk cotton ✨
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
