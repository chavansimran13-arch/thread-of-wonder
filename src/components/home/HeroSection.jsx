import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Heart, Star } from 'lucide-react';
import { fetchProducts, subscribeToProductChanges, getStoredLocalProducts } from '../../services/db';

export default function HeroSection({ onExploreShop, onRequestCustom }) {
  const [featuredItem, setFeaturedItem] = useState(() => {
    const list = getStoredLocalProducts();
    return (list && list.length > 0) ? (list.find((p) => p.isBestSeller || p.badge === 'Artisan Choice') || list[0]) : null;
  });

  useEffect(() => {
    let isMounted = true;
    const loadHeroProduct = () => {
      fetchProducts().then((data) => {
        if (isMounted && data && data.length > 0) {
          const best = data.find((p) => p.isBestSeller || p.badge === 'Artisan Choice') || data[0];
          setFeaturedItem(best);
        }
      });
    };

    loadHeroProduct();

    const unsubscribe = subscribeToProductChanges(loadHeroProduct);
    window.addEventListener('productsUpdated', loadHeroProduct);
    return () => {
      isMounted = false;
      unsubscribe();
      window.removeEventListener('productsUpdated', loadHeroProduct);
    };
  }, []);

  const heroImage = featuredItem?.images?.[0] || '';
  const heroTitle = featuredItem?.name || 'Handcrafted Creation';

  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24 bg-yarn-knit">
      {/* Background Floating Pastel Blobs */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-[#FFEECC] rounded-full filter blur-3xl opacity-70 animate-pulse-glow" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#FEBBCC] rounded-full filter blur-3xl opacity-50 animate-float-slow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & Call to Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Micro Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 bg-[#FFFDF9]/90 border border-[#FEBBCC] px-4 py-1.5 rounded-full shadow-xs text-xs sm:text-sm font-medium text-[#D66A8A]"
            >
              <Sparkles className="w-4 h-4 text-[#D66A8A]" />
              <span>100% Handcrafted Premium Milk Cotton Creations</span>
            </motion.div>

            {/* Main Luxury Heading */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-[#3A2E2B] leading-tight"
            >
              Handmade Wonders Stitched With <span className="text-[#D66A8A] italic">Love & Elegance</span>
            </motion.h1>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-base sm:text-lg text-[#7A6965] max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Immerse yourself in our boutique collection of eternal crochet flower bouquets, adorable amigurumi plushies, hair adornments, and bespoke custom keepsakes.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-3 sm:space-y-0 sm:space-x-4 pt-2"
            >
              <button
                onClick={onExploreShop}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-semibold rounded-full shadow-soft-pink hover:shadow-luxury-hover hover:scale-105 transition-all flex items-center justify-center space-x-2"
              >
                <span>Explore Shop</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onRequestCustom}
                className="w-full sm:w-auto px-8 py-4 bg-[#FFFDF9] text-[#3A2E2B] font-semibold rounded-full border-2 border-[#FEBBCC] hover:bg-[#FFEECC] transition-all flex items-center justify-center space-x-2 shadow-xs"
              >
                <Sparkles className="w-4 h-4 text-[#D66A8A]" />
                <span>Request Custom Order</span>
              </button>
            </motion.div>

            {/* Social Trust Metrics */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="pt-6 flex items-center justify-center lg:justify-start space-x-6 border-t border-[#FEBBCC]/30 text-xs sm:text-sm text-[#7A6965]"
            >
              <div className="flex items-center space-x-1">
                <div className="flex text-[#D66A8A]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-bold text-[#3A2E2B] ml-1">4.9/5</span>
                <span>(500+ Happy Customers)</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Dynamic Hero Visual Frame */}
          <div className="lg:col-span-5 relative flex justify-center">
            
            {/* Main Torn Paper Image Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-md"
            >
              <div className="torn-paper-frame bg-[#FFFDF9] p-3 rounded-2xl shadow-xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
                <div className="relative overflow-hidden rounded-xl aspect-4/5">
                  <img
                    key={heroImage}
                    src={heroImage}
                    alt={heroTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3A2E2B]/40 via-transparent to-transparent" />
                </div>

                {/* Dynamic Signature Note Overlay */}
                <div className="absolute bottom-6 left-6 right-6 bg-[#FFFDF9]/95 backdrop-blur-md p-4 rounded-xl shadow-md border border-[#FEBBCC]/50 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#7A6965] uppercase tracking-wider block truncate max-w-[200px]">
                      {heroTitle}
                    </span>
                    <span className="text-xl font-script text-[#D66A8A] font-bold">handmade with love ♡</span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFEECC] flex items-center justify-center text-xl shadow-xs">
                    💐
                  </div>
                </div>
              </div>


              {/* Floating Decorative Micro Badges */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-4 -right-4 bg-[#FFFDF9] p-3 rounded-2xl shadow-md border border-[#FEBBCC]/40 flex items-center space-x-2 text-xs font-semibold text-[#3A2E2B]"
              >
                <span className="text-lg">🌷</span>
                <span>Eternal Blooms</span>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute -bottom-6 -left-4 bg-[#FFFDF9] p-3 rounded-2xl shadow-md border border-[#FEBBCC]/40 flex items-center space-x-2 text-xs font-semibold text-[#3A2E2B]"
              >
                <Heart className="w-4 h-4 text-[#D66A8A] fill-current" />
                <span>100% Milk Cotton</span>
              </motion.div>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
}
