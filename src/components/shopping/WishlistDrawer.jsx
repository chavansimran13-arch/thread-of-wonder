import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, Trash2, Sparkles } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';

export default function WishlistDrawer() {
  const { wishlist, toggleWishlist, isWishlistOpen, setIsWishlistOpen } = useWishlist();
  const { addToCart } = useCart();

  if (!isWishlistOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-md h-full bg-[#FFFDF9] shadow-2xl flex flex-col justify-between border-l border-[#FEBBCC]/40"
        >
          {/* Header */}
          <div className="p-6 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-[#D96B84] fill-current" />
              <h3 className="text-xl font-serif font-bold text-[#3A2E2B]">Saved Wishlist</h3>
              <span className="px-2 py-0.5 text-xs font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full">
                {wishlist.length}
              </span>
            </div>
            <button
              onClick={() => setIsWishlistOpen(false)}
              className="p-2 text-[#3A2E2B] hover:text-[#D96B84] rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* List of Saved Wishlist Items */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {wishlist.length === 0 ? (
              <div className="py-16 text-center space-y-4 text-[#8C7A75]">
                <div className="w-16 h-16 rounded-full bg-[#FFF5F7] border border-[#FEBBCC] flex items-center justify-center mx-auto">
                  <Heart size={32} className="text-[#FEBBCC]" />
                </div>
                <h4 className="text-base font-bold text-[#3A2E2B]">Your Wishlist is Empty</h4>
                <p className="text-xs max-w-xs mx-auto">
                  Click the heart icon on any handcrafted bouquet or plushie to save your favorite crochet treasures!
                </p>
              </div>
            ) : (
              wishlist.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center space-x-4 p-4 bg-white border border-[#F3E8DE] rounded-2xl shadow-xs hover:border-[#FEBBCC] transition-colors"
                >
                  <img
                    src={product.images ? product.images[0] : product.image}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#E8DCD5]"
                  />

                  <div className="flex-1 space-y-1">
                    <h4 className="text-xs font-bold text-[#3A2E2B] line-clamp-1">{product.name}</h4>
                    <p className="text-xs font-bold text-[#D96B84]">₹{product.price}</p>

                    <button
                      onClick={() => {
                        addToCart(product, 1);
                        toggleWishlist(product);
                      }}
                      className="px-3 py-1 bg-[#D96B84] hover:bg-[#C25870] text-white text-[11px] font-bold rounded-full flex items-center gap-1 shadow-xs transition-all mt-1"
                    >
                      <ShoppingBag size={12} /> Add to Bag
                    </button>
                  </div>

                  <button
                    onClick={() => toggleWishlist(product)}
                    className="p-2 text-[#8C7A75] hover:text-red-600 transition-colors"
                    title="Remove from Wishlist"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {wishlist.length > 0 && (
            <div className="p-6 bg-gradient-to-b from-[#FFFDF9] to-[#FFF5F7] border-t border-[#FEBBCC]/30">
              <button
                onClick={() => setIsWishlistOpen(false)}
                className="w-full py-3 bg-[#3A2E2B] hover:bg-black text-white text-xs font-bold rounded-xl transition-all"
              >
                Continue Browsing Store
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
