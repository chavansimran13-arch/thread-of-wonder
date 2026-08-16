import React, { useState } from 'react';
import { X, Star, Heart, ShoppingBag, ShieldCheck, Sparkles, Check, ChevronRight, Edit3 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';

export default function ProductDetailModal({ product, onClose, onEditProduct }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const { isAdmin } = useAuth();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(
    (product?.colors && product.colors[0]) || 'Default'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  if (!product) return null;

  const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [];
  const selectedImage = images[activeImageIndex] || images[0] || '';
  const isLiked = wishlist.some((item) => item.id === product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden max-h-[90vh] flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 bg-[#FFFDF9]/80 backdrop-blur-md rounded-full text-[#3A2E2B] hover:text-[#D66A8A] hover:bg-[#FFEECC] transition-all shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Image Gallery & Slider */}
        <div className="w-full md:w-1/2 p-6 bg-[#FFEECC]/20 flex flex-col justify-between">
          <div className="relative aspect-square rounded-2xl overflow-hidden shadow-inner border border-[#FEBBCC]/30 mb-4">
            <img
              key={selectedImage}
              src={selectedImage}
              alt={product.name}
              className="w-full h-full object-cover transition-all duration-300"
            />
            {product.badge && (
              <span className="absolute top-3 left-3 px-3 py-1 text-xs font-bold bg-[#D66A8A] text-white rounded-full">
                {product.badge}
              </span>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImageIndex === idx
                      ? 'border-[#D66A8A] scale-105 shadow-xs'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product Specs & Options */}
        <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto flex flex-col justify-between">
          <div>
            {/* Header info */}
            <div className="flex items-center space-x-2 text-xs text-[#7A6965] mb-2">
              <span className="font-bold text-[#D66A8A] uppercase tracking-wider">{product.category}</span>
              <span>•</span>
              <div className="flex items-center space-x-1 text-[#D66A8A]">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span className="font-bold text-[#3A2E2B]">{product.rating}</span>
                <span>({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#3A2E2B] mb-2">
              {product.name}
            </h2>

            {/* Price */}
            <div className="flex items-baseline space-x-3 mb-4">
              <span className="text-3xl font-bold text-[#D66A8A]">₹{product.price}</span>
              {product.originalPrice && (
                <span className="text-sm text-[#7A6965] line-through">₹{product.originalPrice}</span>
              )}
              <span className="text-xs text-[#7A6965] font-medium">(Taxes included)</span>
            </div>

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-2">
                  Select Shade / Palette: <span className="text-[#D66A8A] font-medium">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        selectedColor === color
                          ? 'bg-[#D66A8A] text-white border-[#D66A8A] shadow-xs'
                          : 'bg-[#FFFDF9] text-[#3A2E2B] border-[#FEBBCC] hover:bg-[#FFEECC]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-6 flex items-center space-x-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">Quantity:</label>
              <div className="flex items-center border border-[#FEBBCC] rounded-full overflow-hidden bg-[#FFFDF9]">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-1.5 text-base font-bold text-[#3A2E2B] hover:bg-[#FFEECC]"
                >
                  -
                </button>
                <span className="px-4 py-1.5 text-sm font-bold text-[#3A2E2B]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3.5 py-1.5 text-base font-bold text-[#3A2E2B] hover:bg-[#FFEECC]"
                >
                  +
                </button>
              </div>
            </div>

            {/* Accordion Tabs */}
            <div className="border-t border-[#FEBBCC]/30 pt-4 mb-6">
              <div className="flex space-x-4 border-b border-[#FEBBCC]/30 pb-2 text-xs font-bold uppercase tracking-wider">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`pb-2 transition-colors ${activeTab === 'description' ? 'text-[#D66A8A] border-b-2 border-[#D66A8A]' : 'text-[#7A6965]'}`}
                >
                  Description
                </button>
                <button
                  onClick={() => setActiveTab('materials')}
                  className={`pb-2 transition-colors ${activeTab === 'materials' ? 'text-[#D66A8A] border-b-2 border-[#D66A8A]' : 'text-[#7A6965]'}`}
                >
                  Materials & Care
                </button>
              </div>

              <div className="pt-3 text-xs text-[#7A6965] leading-relaxed">
                {activeTab === 'description' && <p>{product.description}</p>}
                {activeTab === 'materials' && (
                  <div className="space-y-2">
                    <p><strong>Materials:</strong> {product.materials?.join(', ')}</p>
                    <p><strong>Care:</strong> {product.careInstructions}</p>
                    <p><strong>Dimensions:</strong> {product.dimensions}</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-4 border-t border-[#FEBBCC]/30">
            {isAdmin && onEditProduct && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditProduct(product);
                }}
                className="w-full py-2.5 bg-[#FFF5F7] hover:bg-[#FFEAEF] text-[#D96B84] font-bold text-xs rounded-full border border-[#FEBBCC] flex items-center justify-center space-x-2 transition-all"
              >
                <Edit3 className="w-4 h-4 text-[#D96B84]" />
                <span>Edit Product in Artisan Portal</span>
              </button>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  addToCart(product, quantity, selectedColor);
                  onClose();
                }}
                className="flex-1 py-3.5 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-semibold rounded-full shadow-soft-pink hover:scale-102 transition-all flex items-center justify-center space-x-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add {quantity} to Bag (₹{product.price * quantity})</span>
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`p-3.5 rounded-full border border-[#FEBBCC] transition-colors ${
                  isLiked ? 'bg-[#D66A8A] text-white' : 'bg-[#FFFDF9] text-[#3A2E2B] hover:bg-[#FFEECC]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>
            
            <div className="flex items-center justify-center space-x-2 text-[11px] text-[#7A6965]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D66A8A]" />
              <span>Handcrafted with love • Secured Razorpay Checkout</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
