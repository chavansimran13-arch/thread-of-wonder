import React, { useState } from 'react';
import { X, CreditCard, Truck, ShieldCheck, CheckCircle2, Heart, Sparkles, Printer } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { processRazorpayPayment } from '../../services/payment';
import { createOrder } from '../../services/db';
import confetti from 'canvas-confetti';

export default function CheckoutModal({ isOpen, onClose, onOrderComplete }) {
  const { cart, grandTotal, subtotal, discountAmount, shippingFee, clearCart } = useCart();

  const [step, setStep] = useState(1); // 1: Shipping, 2: Payment, 3: Success Receipt
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptData, setReceiptData] = useState(null);

  const [customer, setCustomer] = useState({
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    phone: '+91 98765 43210',
    address: 'Flat 402, Lotus Garden Apartments, Indiranagar',
    city: 'Bengaluru',
    pincode: '560038'
  });

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    setCustomer({ ...customer, [e.target.name]: e.target.value });
  };

  const saveOrderToDatabase = async (paymentId, method) => {
    const orderPayload = {
      customer_name: customer.name,
      customer_email: customer.email,
      customer_phone: customer.phone,
      shipping_address: { address: customer.address, city: customer.city, pincode: customer.pincode },
      items: cart.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        color: item.selectedColor,
        price: item.product.price,
        quantity: item.quantity
      })),
      total_amount: grandTotal,
      status: 'Processing'
    };
    return await createOrder(orderPayload);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const generatedOrderId = 'TOW-' + Math.floor(100000 + Math.random() * 900000);

    if (paymentMethod === 'razorpay') {
      await processRazorpayPayment({
        orderId: generatedOrderId,
        amount: grandTotal,
        customer,
        onSuccess: async (paymentInfo) => {
          const dbResult = await saveOrderToDatabase(paymentInfo.paymentId, 'Razorpay');
          setIsProcessing(false);
          setReceiptData({
            orderId: dbResult.trackingNumber || generatedOrderId,
            paymentId: paymentInfo.paymentId,
            method: 'Razorpay (Cards / UPI / NetBanking)',
            date: new Date().toLocaleString(),
            items: [...cart],
            total: grandTotal,
            customer
          });
          clearCart();
          setStep(3);
          try { confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } }); } catch {}
        },
        onFailure: (err) => {
          setIsProcessing(false);
          alert('Payment Failed or Cancelled. Please try again.');
        }
      });
    } else {
      // Cash on Delivery
      const paymentId = 'COD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const dbResult = await saveOrderToDatabase(paymentId, 'Cash on Delivery');
      setIsProcessing(false);
      setReceiptData({
        orderId: dbResult.trackingNumber || generatedOrderId,
        paymentId: paymentId,
        method: 'Cash on Delivery',
        date: new Date().toLocaleString(),
        items: [...cart],
        total: grandTotal,
        customer
      });
      clearCart();
      setStep(3);
      try { confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } }); } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-6 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🛍️</span>
            <div>
              <h2 className="text-xl font-serif font-bold text-[#3A2E2B]">
                {step === 3 ? 'Order Receipt' : 'Secure Checkout'}
              </h2>
              <p className="text-xs text-[#7A6965]">Threads Of Wonder • Handmade With Love</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#3A2E2B] hover:text-[#D66A8A] hover:bg-[#FFEECC] rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicators */}
        {step !== 3 && (
          <div className="flex border-b border-[#FEBBCC]/20 text-xs font-bold text-[#7A6965]">
            <div className={`flex-1 py-3 text-center border-b-2 ${step === 1 ? 'border-[#D66A8A] text-[#D66A8A] bg-[#FFEECC]/20' : 'border-transparent'}`}>
              1. Shipping Address
            </div>
            <div className={`flex-1 py-3 text-center border-b-2 ${step === 2 ? 'border-[#D66A8A] text-[#D66A8A] bg-[#FFEECC]/20' : 'border-transparent'}`}>
              2. Payment & Confirmation
            </div>
          </div>
        )}

        {/* STEP 1: Shipping Address Form */}
        {step === 1 && (
          <form onSubmit={() => setStep(2)} className="p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={customer.name}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={customer.phone}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={customer.email}
                onChange={handleInputChange}
                className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Delivery Address</label>
              <textarea
                rows="2"
                name="address"
                value={customer.address}
                onChange={handleInputChange}
                className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  value={customer.city}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  value={customer.pincode}
                  onChange={handleInputChange}
                  className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold rounded-full shadow-soft-pink hover:scale-101 transition-all mt-4"
            >
              Continue to Payment (₹{grandTotal})
            </button>
          </form>
        )}

        {/* STEP 2: Payment Selection & Razorpay trigger */}
        {step === 2 && (
          <form onSubmit={handlePaymentSubmit} className="p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">
                Select Payment Method
              </label>

              {/* Razorpay Option */}
              <div
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition-all ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#D66A8A] bg-[#FFEECC]/40 shadow-xs'
                    : 'border-[#FEBBCC]/40 bg-[#FFFDF9]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-6 h-6 text-[#D66A8A]" />
                  <div>
                    <h4 className="text-sm font-bold text-[#3A2E2B]">Razorpay Payment Gateway</h4>
                    <p className="text-xs text-[#7A6965]">UPI (Google Pay / PhonePe / Paytm), Credit / Debit Cards, NetBanking</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#D66A8A] bg-[#FEBBCC]/40 px-2.5 py-1 rounded-full">Fast & Secure</span>
              </div>

              {/* Cash On Delivery Option */}
              <div
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border-2 cursor-pointer flex items-center justify-between transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-[#D66A8A] bg-[#FFEECC]/40 shadow-xs'
                    : 'border-[#FEBBCC]/40 bg-[#FFFDF9]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Truck className="w-6 h-6 text-[#5C4033]" />
                  <div>
                    <h4 className="text-sm font-bold text-[#3A2E2B]">Cash on Delivery</h4>
                    <p className="text-xs text-[#7A6965]">Pay with cash upon package arrival</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Summary Box */}
            <div className="p-4 rounded-2xl bg-[#FFEECC]/30 border border-[#FEBBCC]/40 text-xs space-y-1.5">
              <div className="flex justify-between font-bold text-[#3A2E2B]">
                <span>Total Amount Payable:</span>
                <span className="text-base text-[#D66A8A]">₹{grandTotal}</span>
              </div>
              <p className="text-[11px] text-[#7A6965]">Delivering to: {customer.name}, {customer.city} ({customer.pincode})</p>
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-3.5 bg-[#F5EBE6] text-[#3A2E2B] font-bold text-xs rounded-full"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isProcessing}
                className="flex-1 py-3.5 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold text-sm rounded-full shadow-soft-pink hover:scale-101 transition-all"
              >
                {isProcessing ? 'Processing Payment...' : `Pay ₹${grandTotal} & Place Order`}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Success Receipt View */}
        {step === 3 && receiptData && (
          <div className="p-6 sm:p-8 space-y-6 text-center">
            <div className="w-16 h-16 bg-[#FFEECC] rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner">
              🎉
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#3A2E2B]">
              Order Confirmed & Stitched With Love!
            </h2>

            <div className="p-6 bg-[#FFFDF9] border border-[#FEBBCC] rounded-2xl text-left text-xs space-y-2 font-mono">
              <div className="flex justify-between font-bold text-sm text-[#D66A8A] border-b pb-2">
                <span>Order ID: {receiptData.orderId}</span>
                <span>{receiptData.date}</span>
              </div>
              <p><strong>Payment ID:</strong> {receiptData.paymentId}</p>
              <p><strong>Payment Method:</strong> {receiptData.method}</p>
              <p><strong>Customer:</strong> {receiptData.customer.name} ({receiptData.customer.phone})</p>
              <p><strong>Shipping Address:</strong> {receiptData.customer.address}, {receiptData.customer.city} - {receiptData.customer.pincode}</p>
              
              <div className="border-t border-b py-2 my-2 space-y-1">
                {receiptData.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.product.name} ({item.selectedColor}) x{item.quantity}</span>
                    <span>₹{item.product.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-base font-bold text-[#3A2E2B]">
                <span>Total Paid:</span>
                <span className="text-[#D66A8A]">₹{receiptData.total}</span>
              </div>
            </div>

            <div className="flex justify-center space-x-4">
              <button
                onClick={() => window.print()}
                className="px-6 py-3 bg-[#FFEECC] text-[#3A2E2B] text-xs font-bold rounded-full hover:bg-[#FFDDCC] flex items-center space-x-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Receipt</span>
              </button>
              
              <button
                onClick={onClose}
                className="px-8 py-3 bg-[#D66A8A] text-white text-xs font-bold rounded-full shadow-soft-pink"
              >
                Back to Store
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
