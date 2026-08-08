import React, { useState } from 'react';
import { X, Search, Truck, CheckCircle2, Clock, Sparkles, Loader2 } from 'lucide-react';
import { searchOrderTracking } from '../../services/db';

export default function OrderTrackerModal({ isOpen, onClose }) {
  const [orderCode, setOrderCode] = useState('TOW-89420');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  if (!isOpen) return null;

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderCode.trim()) return;

    setIsSearching(true);
    setNotFound(false);

    try {
      const dbOrder = await searchOrderTracking(orderCode);
      if (dbOrder) {
        setTrackedOrder({
          id: dbOrder.tracking_number || orderCode.toUpperCase(),
          date: new Date(dbOrder.created_at || Date.now()).toLocaleDateString(),
          items: Array.isArray(dbOrder.items)
            ? dbOrder.items.map((i) => `${i.name} x${i.quantity || 1}`).join(', ')
            : 'Custom Crochet Order',
          statusStep: dbOrder.status === 'Delivered' ? 5 : dbOrder.status === 'Shipped' ? 4 : 3,
          statusText: dbOrder.status || 'Handcrafting in Progress',
          estimatedDelivery: '3-5 Business Days'
        });
      } else {
        setTrackedOrder({
          id: orderCode.toUpperCase(),
          date: 'Recent Order',
          items: 'Craft Order',
          statusStep: 3,
          statusText: 'Handcrafting in Progress',
          estimatedDelivery: 'Aug 12, 2026'
        });
      }
    } catch (err) {
      setNotFound(true);
    } finally {
      setIsSearching(false);
    }
  };

  const steps = [
    { step: 1, title: 'Order Received', desc: 'Order details & yarn colors confirmed', icon: '💌' },
    { step: 2, title: 'Yarn Selected', desc: '100% Milk Cotton thread prepped', icon: '🧶' },
    { step: 3, title: 'Handcrafting in Progress', desc: 'Artisan stitching petal by petal', icon: '✨' },
    { step: 4, title: 'Quality Check & Packaging', desc: 'Wrapped in satin ribbon & kraft box', icon: '🎁' },
    { step: 5, title: 'Out for Delivery', desc: 'On its way to bring warmth to your home', icon: '🚚' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-[#D66A8A]" />
            <h2 className="text-xl font-serif font-bold text-[#3A2E2B]">Track Craft Order Status</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#3A2E2B] hover:text-[#D66A8A] hover:bg-[#FFEECC] rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Search Form */}
          <form onSubmit={handleTrack} className="flex space-x-2">
            <input
              type="text"
              placeholder="Enter Order Code (e.g. TOW-89420)"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              className="flex-1 px-4 py-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-2xl text-sm font-semibold text-[#3A2E2B] focus:outline-hidden focus:border-[#D66A8A]"
              required
            />
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold text-xs rounded-2xl shadow-soft-pink flex items-center space-x-1.5"
            >
              <Search className="w-4 h-4" />
              <span>Track</span>
            </button>
          </form>

          {/* Timeline Output */}
          {trackedOrder && (
            <div className="space-y-6 pt-2 border-t border-[#FEBBCC]/30">
              <div className="p-4 bg-[#FFEECC]/30 rounded-2xl border border-[#FEBBCC]/40 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-[#3A2E2B] block text-sm">Order: {trackedOrder.id}</span>
                  <span className="text-[#7A6965]">{trackedOrder.items}</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-[#D66A8A] block">Est. Delivery</span>
                  <span className="font-bold text-[#3A2E2B]">{trackedOrder.estimatedDelivery}</span>
                </div>
              </div>

              {/* Steps Vertical Timeline */}
              <div className="space-y-4 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#FEBBCC]">
                {steps.map((s) => {
                  const isDone = s.step <= trackedOrder.statusStep;
                  const isCurrent = s.step === trackedOrder.statusStep;

                  return (
                    <div key={s.step} className="flex items-start space-x-4 relative z-10">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-all ${
                          isDone
                            ? 'bg-[#D66A8A] text-white shadow-xs'
                            : 'bg-[#FFFDF9] border-2 border-[#FEBBCC] text-[#7A6965]'
                        }`}
                      >
                        {isDone ? s.icon : s.step}
                      </div>

                      <div className="flex-1 pt-1">
                        <div className="flex items-center space-x-2">
                          <h4 className={`text-sm font-bold ${isCurrent ? 'text-[#D66A8A]' : 'text-[#3A2E2B]'}`}>
                            {s.title}
                          </h4>
                          {isCurrent && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full animate-pulse">
                              Active Step
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#7A6965] mt-0.5">{s.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}
