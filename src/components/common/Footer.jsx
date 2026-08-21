import React from 'react';
import { Heart, Mail, MessageCircle, MapPin, Send, Sparkles, Camera, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Footer({ onOpenTab, onOpenPolicy, onOpenAdmin }) {
  const { isAdmin } = useAuth();
  return (
    <footer className="bg-[#FFEECC]/40 border-t border-[#FEBBCC]/40 pt-16 pb-12 relative overflow-hidden">
      
      {/* Background Soft Blobs */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#FEBBCC] rounded-full filter blur-3xl opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Knotscape Style Trust Badges Bar */}
        <div className="mb-12 grid grid-cols-2 md:grid-cols-4 gap-4 p-4 sm:p-6 bg-[#FBF8F3] rounded-3xl border border-[#FEBBCC]/40 shadow-xs text-center">
          <div className="flex flex-col items-center space-y-1">
            <span className="text-2xl">🧶</span>
            <span className="text-xs font-bold text-[#3A2E2B]">100% Milk Cotton</span>
            <span className="text-[10px] text-[#7A6965]">Soft & Long-lasting</span>
          </div>
          <div className="flex flex-col items-center space-y-1">
            <span className="text-2xl">💐</span>
            <span className="text-xs font-bold text-[#3A2E2B]">Eternal Flowers</span>
            <span className="text-[10px] text-[#7A6965]">Never fade or wither</span>
          </div>
          <div className="flex flex-col items-center space-y-1">
            <span className="text-2xl">📦</span>
            <span className="text-xs font-bold text-[#3A2E2B]">Pan-India Delivery</span>
            <span className="text-[10px] text-[#7A6965]">Safe & Trackable</span>
          </div>
          <div className="flex flex-col items-center space-y-1">
            <span className="text-2xl">🔒</span>
            <span className="text-xs font-bold text-[#3A2E2B]">Secure Checkout</span>
            <span className="text-[10px] text-[#7A6965]">UPI & Card Payments</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#FEBBCC]/30">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-3xl">🧶</span>
              <div>
                <span className="text-2xl font-serif font-bold text-[#3A2E2B] block">Threads Of Wonder</span>
                <span className="text-sm font-script text-[#D66A8A] font-bold">handmade with love ♡</span>
              </div>
            </div>
            
            <p className="text-xs text-[#7A6965] leading-relaxed max-w-sm">
              Luxury handcrafted crochet boutique. Creating eternal flower bouquets, adorable plushies, hair accessories, and bespoke custom keepsakes loop by loop.
            </p>

            <div className="flex items-center space-x-3 pt-2">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#FEBBCC] flex items-center justify-center text-[#D66A8A] hover:bg-[#D66A8A] hover:text-white transition-all shadow-xs" title="Instagram">
                <Camera className="w-4 h-4" />
              </a>
              <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#FEBBCC] flex items-center justify-center text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all shadow-xs" title="WhatsApp">
                <MessageCircle className="w-4 h-4" />
              </a>
              <a href="mailto:hello@threadsofwonder.com" className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#FEBBCC] flex items-center justify-center text-[#D66A8A] hover:bg-[#D66A8A] hover:text-white transition-all shadow-xs" title="Email">
                <Mail className="w-4 h-4" />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#FFFDF9] border border-[#FEBBCC] flex items-center justify-center text-[#D66A8A] hover:bg-[#D66A8A] hover:text-white transition-all shadow-xs" title="Pinterest">
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-4">Shop Collections</h4>
            <ul className="space-y-2 text-xs text-[#7A6965]">
              <li><button onClick={() => onOpenTab('shop')} className="hover:text-[#D66A8A] transition-colors">Flower Bouquets</button></li>
              <li><button onClick={() => onOpenTab('shop')} className="hover:text-[#D66A8A] transition-colors">Mini Amigurumi Plushies</button></li>
              <li><button onClick={() => onOpenTab('shop')} className="hover:text-[#D66A8A] transition-colors">Hair Accessories</button></li>
              <li><button onClick={() => onOpenTab('shop')} className="hover:text-[#D66A8A] transition-colors">Bookmarks & Charms</button></li>
              <li><button onClick={() => onOpenTab('custom-orders')} className="hover:text-[#D66A8A] font-bold text-[#D66A8A]">Request Custom Order</button></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-4">Customer Care & Admin</h4>
            <ul className="space-y-2 text-xs text-[#7A6965]">
              <li><button onClick={() => onOpenPolicy('faq')} className="hover:text-[#D66A8A] transition-colors">FAQ & Care Guides</button></li>
              <li><button onClick={() => onOpenPolicy('shipping')} className="hover:text-[#D66A8A] transition-colors">Shipping & Delivery Policy</button></li>
              <li><button onClick={() => onOpenPolicy('privacy')} className="hover:text-[#D66A8A] transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => onOpenTab('contact')} className="hover:text-[#D66A8A] transition-colors">Contact Support</button></li>
              {isAdmin && (
                <li>
                  <button onClick={onOpenAdmin} className="hover:text-[#D66A8A] font-bold text-[#D96B84] transition-colors">
                    🛡️ Artisan Admin Portal
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">Stay Stitched Together</h4>
            <p className="text-xs text-[#7A6965]">Subscribe to receive secret yarn drops, coupon codes, and seasonal bouquet updates!</p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Subscribed to Threads Of Wonder newsletter!'); }} className="flex space-x-1">
              <input
                type="email"
                placeholder="Enter your email..."
                className="w-full px-3 py-2 text-xs bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl focus:outline-hidden text-[#3A2E2B]"
                required
              />
              <button type="submit" className="p-2 bg-[#D66A8A] text-white rounded-xl hover:bg-[#C25475]">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A6965]">
          <p>© 2026 Threads Of Wonder. All Rights Reserved. Crafted with love ♡</p>
          <div className="flex items-center space-x-2 mt-4 sm:mt-0 font-medium">
            <span>Powered by Razorpay Modular SDK</span>
            <span>•</span>
            <span className="text-[#D66A8A] font-bold">100% Handcrafted</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
