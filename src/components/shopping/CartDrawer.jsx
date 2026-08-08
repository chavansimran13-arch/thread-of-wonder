import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Tag, ShieldCheck, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function CartDrawer({ onProceedCheckout }) {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingFee,
    grandTotal
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const result = applyCoupon(couponInput);
    if (!result.success) {
      setCouponError(result.message);
    } else {
      setCouponError('');
      setCouponInput('');
    }
  };

  const freeShippingThreshold = 1499;
  const progressPercent = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFDF9] border-l border-[#FEBBCC]/40 shadow-2xl flex flex-col justify-between">
          
          {/* Top Header */}
          <div className="p-6 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShoppingBag className="w-5 h-5 text-[#D66A8A]" />
              <h2 className="text-xl font-serif font-bold text-[#3A2E2B]">Your Craft Bag</h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-[#3A2E2B] hover:text-[#D66A8A] hover:bg-[#FFEECC] rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="px-6 py-3 bg-[#FFFDF9] border-b border-[#FEBBCC]/20">
            <div className="flex justify-between items-center text-xs font-semibold text-[#3A2E2B] mb-1">
              <span>
                {subtotal >= freeShippingThreshold ? (
                  <strong className="text-[#D66A8A]">🎉 You unlocked FREE Shipping!</strong>
                ) : (
                  `Add ₹${freeShippingThreshold - subtotal} more for FREE Shipping`
                )}
              </span>
            </div>
            <div className="w-full h-2 bg-[#FFEECC] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FEBBCC] to-[#D66A8A] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-[#FFEECC] rounded-full flex items-center justify-center text-3xl mx-auto">
                  🧶
                </div>
                <p className="text-base font-semibold text-[#3A2E2B]">Your craft bag is empty</p>
                <p className="text-xs text-[#7A6965]">Explore our handcrafted bouquets and plushies to add warmth to your day!</p>
              </div>
            ) : (
              cart.map((item, idx) => (
                <div
                  key={`${item.product.id}-${item.selectedColor}-${idx}`}
                  className="flex space-x-4 p-4 rounded-2xl bg-[#FFFDF9] border border-[#FEBBCC]/30 shadow-xs"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-18 h-18 object-cover rounded-xl border border-[#FFEECC]"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-[#3A2E2B] line-clamp-1">{item.product.name}</h4>
                        <button
                          onClick={() => removeFromCart(item.product.id, item.selectedColor)}
                          className="text-[#7A6965] hover:text-[#D66A8A]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-[11px] text-[#7A6965]">Shade: {item.selectedColor}</span>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center border border-[#FEBBCC] rounded-full bg-[#FFFDF9]">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.selectedColor, -1)}
                          className="px-2 py-0.5 text-xs font-bold text-[#3A2E2B]"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.selectedColor, 1)}
                          className="px-2 py-0.5 text-xs font-bold text-[#3A2E2B]"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#D66A8A]">₹{item.product.price * item.quantity}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Breakdown */}
          {cart.length > 0 && (
            <div className="p-6 bg-[#FFFDF9] border-t border-[#FEBBCC]/30 space-y-4">
              
              {/* Coupon Form */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between p-2.5 bg-[#FFEECC] rounded-xl text-xs">
                  <span className="font-bold text-[#3A2E2B]">
                    🏷️ Coupon <strong>{appliedCoupon.code}</strong> Applied (-₹{discountAmount})
                  </span>
                  <button onClick={removeCoupon} className="text-[#D66A8A] font-bold text-xs">Remove</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Coupon code (e.g. WONDER10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs border border-[#FEBBCC] rounded-xl focus:outline-hidden text-[#3A2E2B]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#FFEECC] text-[#3A2E2B] text-xs font-bold rounded-xl hover:bg-[#FFDDCC]"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="text-[11px] text-red-500 font-medium">{couponError}</p>}

              {/* Subtotals */}
              <div className="space-y-1.5 text-xs text-[#7A6965]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#D66A8A]">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span>{shippingFee === 0 ? <strong className="text-green-600">FREE</strong> : `₹${shippingFee}`}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#3A2E2B] pt-2 border-t border-[#FEBBCC]/30">
                  <span>Total Amount</span>
                  <span className="text-[#D66A8A]">₹{grandTotal}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  onProceedCheckout();
                }}
                className="w-full py-4 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold rounded-full shadow-soft-pink hover:scale-101 transition-all flex items-center justify-center space-x-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
