import React from 'react';
import { Star, Heart, Eye, ShoppingBag, Edit3 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductCard({ product, onQuickView, onEditProduct }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const { isAdmin } = useAuth();

  const isLiked = wishlist.some((item) => item.id === product.id);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group relative rounded-2xl sm:rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/30 hover:border-[#FEBBCC] shadow-xs hover:shadow-luxury-hover transition-all duration-300 overflow-hidden flex flex-col justify-between">
      
      {/* Image Container */}
      <div 
        onClick={() => onQuickView(product)}
        className="relative aspect-4/5 sm:aspect-square overflow-hidden bg-[#FFEECC]/30 cursor-pointer"
      >
        <img
          key={product.images?.[0]}
          src={product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1 z-10">
          {product.badge && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[11px] font-bold bg-[#D66A8A] text-white rounded-full shadow-xs">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[11px] font-bold bg-[#FFEECC] text-[#3A2E2B] rounded-full shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Admin Action & Wishlist Button */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 z-20">
          {isAdmin && onEditProduct && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onEditProduct(product);
              }}
              className="p-1.5 sm:p-2.5 rounded-full bg-[#D66A8A] text-white shadow-md hover:bg-[#C25870] transition-all cursor-pointer z-30"
              title="Edit Product Details"
            >
              <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              toggleWishlist(product);
            }}
            className={`p-2 sm:p-2.5 rounded-full backdrop-blur-md transition-all z-30 ${
              isLiked
                ? 'bg-[#D66A8A] text-white'
                : 'bg-white/80 text-[#5C4033] hover:bg-white hover:text-[#D66A8A]'
            }`}
            title={isLiked ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Quick View Button for Touch/Click */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2 pointer-events-none z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="px-3 py-2 sm:px-4 sm:py-2.5 bg-[#FFFDF9] text-[#3A2E2B] font-semibold text-[11px] sm:text-xs rounded-full shadow-lg hover:bg-[#FFEECC] transition-all flex items-center space-x-1 transform translate-y-2 group-hover:translate-y-0 pointer-events-auto cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#D66A8A]" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Card Info Details */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
        <div>
          {/* Rating */}
          <div className="flex items-center space-x-1 text-[11px] sm:text-xs text-[#7A6965] mb-0.5 sm:mb-1">
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current text-[#D66A8A]" />
            <span className="font-bold text-[#3A2E2B]">{product.rating}</span>
            <span className="text-[10px] sm:text-xs">({product.reviewsCount})</span>
          </div>

          {/* Title */}
          <h3
            onClick={() => onQuickView(product)}
            className="font-heading-knotscape text-sm sm:text-base font-bold text-[#3A2E2B] group-hover:text-[#D66A8A] transition-colors cursor-pointer line-clamp-1 leading-snug"
          >
            {product.name}
          </h3>

          <p className="text-[11px] sm:text-xs text-[#7A6965] line-clamp-2 mt-0.5 sm:mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Add to Cart Action */}
        <div className="pt-2 flex items-center justify-between border-t border-[#FEBBCC]/20">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:space-x-1.5">
            <span className="text-base sm:text-lg font-bold text-[#D66A8A]">₹{product.price}</span>
            {product.originalPrice && (
              <span className="text-[10px] sm:text-xs text-[#7A6965] line-through">₹{product.originalPrice}</span>
            )}
          </div>

          <button
            onClick={() => addToCart(product, 1)}
            className="p-2 sm:p-2.5 bg-[#FFEECC] text-[#3A2E2B] hover:bg-[#D66A8A] hover:text-white rounded-xl sm:rounded-2xl transition-all duration-200 shadow-xs flex items-center justify-center group-active:scale-95"
            title="Add to Bag"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
