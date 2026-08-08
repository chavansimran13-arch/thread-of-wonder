import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Package, Palette, MapPin, Shield, LogOut, Truck, Sparkles, Clock, CheckCircle2, Heart, Copy, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../../services/supabase';

export default function UserProfileModal({ isOpen, onClose, onOpenTracker }) {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'custom-requests', 'addresses', 'settings'
  const [userOrders, setUserOrders] = useState([]);
  const [userCustomRequests, setUserCustomRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');

  // Editable Profile State
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [phone, setPhone] = useState(user?.user_metadata?.phone || '+91 98765 43210');
  const [savedAddress, setSavedAddress] = useState(user?.user_metadata?.address || 'Flat 402, Lotus Garden Apartments, Indiranagar, Bengaluru - 560038');
  const [updateMsg, setUpdateMsg] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      setFullName(user.user_metadata?.full_name || '');
      loadUserData();
    }
  }, [isOpen, user, activeTab]);

  const loadUserData = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      if (isSupabaseConfigured()) {
        if (activeTab === 'orders') {
          const { data } = await supabase
            .from('orders')
            .select('*')
            .or(`customer_email.ilike.${user.email},user_id.eq.${user.id}`)
            .order('created_at', { ascending: false });
          setUserOrders(data || []);
        } else if (activeTab === 'custom-requests') {
          const { data } = await supabase
            .from('custom_orders')
            .select('*')
            .or(`customer_email.ilike.${user.email},user_id.eq.${user.id}`)
            .order('created_at', { ascending: false });
          setUserCustomRequests(data || []);
        }
      } else {
        // Fallback demo user data
        setUserOrders([
          {
            id: 'ord-demo-1',
            tracking_number: 'TOW-883921',
            created_at: new Date().toISOString(),
            status: 'Crafting in Progress',
            total_amount: 1899,
            items: [{ name: 'Eternal Pastel Tulip & Daisy Bouquet', color: 'Pastel Rose & Cream', quantity: 1, price: 1899 }]
          }
        ]);
        setUserCustomRequests([
          {
            id: 'cust-demo-1',
            item_type: 'Custom Crochet Bunny Plushie',
            yarn_color: 'Matcha Green & Cream',
            custom_text: 'For baby shower gift with name tag',
            status: 'Approved & Stitched',
            created_at: new Date().toISOString()
          }
        ]);
      }
    } catch (err) {
      console.warn('Error loading user profile data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUpdateMsg('');
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.updateUser({
          data: { full_name: fullName, phone, address: savedAddress }
        });
        setUpdateMsg('Profile details updated successfully!');
        setTimeout(() => setUpdateMsg(''), 3000);
      } catch (err) {
        setUpdateMsg('Failed to update profile.');
      }
    } else {
      setUpdateMsg('Profile details saved locally!');
      setTimeout(() => setUpdateMsg(''), 3000);
    }
  };

  if (!isOpen || !user) return null;

  const memberSince = user.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '2026';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-3xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden my-6"
        >
          {/* Top Banner Header */}
          <div className="relative p-6 sm:p-8 bg-gradient-to-r from-[#FFF5F7] via-[#FFEECC]/40 to-[#FFFDF9] border-b border-[#FEBBCC]/30">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-[#8C7A75] hover:text-[#3A2E2B] rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[#FEBBCC] to-[#D96B84] text-white flex items-center justify-center text-2xl font-serif font-bold shadow-md shadow-[#D96B84]/20 border-2 border-white">
                {(fullName || user.email || 'U').charAt(0).toUpperCase()}
              </div>

              <div className="text-center sm:text-left space-y-1">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-2xl font-serif font-bold text-[#3A2E2B]">
                    {fullName || 'Valued Artisan Customer'}
                  </h3>
                  <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full flex items-center gap-1">
                    <Sparkles size={12} className="text-[#D96B84]" /> VIP Member
                  </span>
                </div>
                <p className="text-xs text-[#8C7A75]">{user.email}</p>
                <p className="text-[11px] text-[#A3928E]">Customer Member Since {memberSince}</p>
              </div>
            </div>
          </div>

          {/* Navigation Bar */}
          <div className="flex border-b border-[#FEBBCC]/20 bg-[#FFFDF9] px-6 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                activeTab === 'orders'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Package size={16} />
              My Orders ({userOrders.length})
            </button>

            <button
              onClick={() => setActiveTab('custom-requests')}
              className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                activeTab === 'custom-requests'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Palette size={16} />
              Custom Studio Requests ({userCustomRequests.length})
            </button>

            <button
              onClick={() => setActiveTab('addresses')}
              className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                activeTab === 'addresses'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <MapPin size={16} />
              Saved Address
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold border-b-2 whitespace-nowrap transition-all ${
                activeTab === 'settings'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <User size={16} />
              Account Settings
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8 max-h-[60vh] overflow-y-auto">
            {isLoading ? (
              <div className="py-12 text-center text-[#8C7A75]">
                <div className="w-6 h-6 border-2 border-[#D96B84] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-xs">Fetching your history...</p>
              </div>
            ) : (
              <>
                {/* TAB 1: MY ORDERS */}
                {activeTab === 'orders' && (
                  <div className="space-y-4">
                    {userOrders.length === 0 ? (
                      <div className="p-8 text-center text-[#8C7A75] bg-[#FFF5F7] rounded-2xl border border-[#FEBBCC]/40 space-y-3">
                        <span className="text-3xl">🛍️</span>
                        <h4 className="font-bold text-[#3A2E2B] text-sm">No Orders Placed Yet</h4>
                        <p className="text-xs max-w-sm mx-auto">Explore our handmade crochet collection and place your first order!</p>
                      </div>
                    ) : (
                      userOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-5 bg-white border border-[#F3E8DE] rounded-2xl shadow-xs space-y-3 hover:border-[#FEBBCC] transition-colors"
                        >
                          <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b border-[#F3E8DE]">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-sm text-[#D96B84]">
                                  {ord.tracking_number || ord.id}
                                </span>
                                <button
                                  onClick={() => handleCopy(ord.tracking_number || ord.id)}
                                  className="text-[#8C7A75] hover:text-[#D96B84] transition-colors"
                                  title="Copy Tracking ID"
                                >
                                  {copiedCode === (ord.tracking_number || ord.id) ? (
                                    <Check size={14} className="text-emerald-600" />
                                  ) : (
                                    <Copy size={14} />
                                  )}
                                </button>
                              </div>
                              <p className="text-[11px] text-[#8C7A75]">
                                Placed on {new Date(ord.created_at || Date.now()).toLocaleDateString()}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="px-3 py-1 bg-[#FFEECC] text-[#3A2E2B] text-xs font-bold rounded-full">
                                {ord.status || 'Handcrafting In Progress'}
                              </span>
                              <button
                                onClick={() => {
                                  onClose();
                                  if (onOpenTracker) onOpenTracker();
                                }}
                                className="px-3 py-1 bg-[#D96B84] text-white text-xs font-bold rounded-full hover:bg-[#C25870] flex items-center gap-1 shadow-xs"
                              >
                                <Truck size={12} /> Track
                              </button>
                            </div>
                          </div>

                          {/* Items Purchased */}
                          <div className="space-y-1 text-xs text-[#5A4B46]">
                            {Array.isArray(ord.items) ? (
                              ord.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center py-1">
                                  <span>🧶 {item.name || item.product?.name} ({item.color || item.selectedColor || 'Custom'}) x{item.quantity || 1}</span>
                                  <span className="font-semibold text-[#3A2E2B]">₹{(item.price || item.product?.price || 0) * (item.quantity || 1)}</span>
                                </div>
                              ))
                            ) : (
                              <div className="py-1">Handcrafted Crochet Package</div>
                            )}
                          </div>

                          <div className="pt-2 border-t border-[#F3E8DE] flex justify-between items-center text-xs font-bold text-[#3A2E2B]">
                            <span>Total Paid:</span>
                            <span className="text-sm text-[#D96B84]">₹{ord.total_amount}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 2: CUSTOM REQUESTS */}
                {activeTab === 'custom-requests' && (
                  <div className="space-y-4">
                    {userCustomRequests.length === 0 ? (
                      <div className="p-8 text-center text-[#8C7A75] bg-[#FFF5F7] rounded-2xl border border-[#FEBBCC]/40 space-y-3">
                        <span className="text-3xl">🎨</span>
                        <h4 className="font-bold text-[#3A2E2B] text-sm">No Custom Requests Yet</h4>
                        <p className="text-xs max-w-sm mx-auto">Have a custom yarn idea or photo inspiration? Submit a request in our Custom Studio!</p>
                      </div>
                    ) : (
                      userCustomRequests.map((req) => (
                        <div key={req.id} className="p-5 bg-white border border-[#F3E8DE] rounded-2xl space-y-2">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-sm text-[#3A2E2B]">{req.item_type}</h4>
                            <span className="px-2.5 py-0.5 text-[11px] font-bold bg-[#FEBBCC]/40 text-[#3A2E2B] rounded-full">
                              {req.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A4B46]">Colors: {req.yarn_color}</p>
                          {req.custom_text && <p className="text-xs text-[#8C7A75] italic">"{req.custom_text}"</p>}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 3: SAVED ADDRESS */}
                {activeTab === 'addresses' && (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    {updateMsg && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 rounded-xl flex items-center gap-2">
                        <CheckCircle2 size={16} /> {updateMsg}
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-[#5A4B46] mb-1">
                        Default Delivery Address
                      </label>
                      <textarea
                        rows="3"
                        value={savedAddress}
                        onChange={(e) => setSavedAddress(e.target.value)}
                        placeholder="House no, Street, Apartment, City, Pincode..."
                        className="w-full p-3 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:outline-none focus:border-[#D96B84]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5A4B46] mb-1">
                        Contact Phone Number
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:outline-none focus:border-[#D96B84]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="py-2.5 px-5 bg-[#D96B84] hover:bg-[#C25870] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                    >
                      Save Shipping Address
                    </button>
                  </form>
                )}

                {/* TAB 4: ACCOUNT SETTINGS */}
                {activeTab === 'settings' && (
                  <div className="space-y-6">
                    <form onSubmit={handleSaveProfile} className="space-y-4 bg-white p-5 rounded-2xl border border-[#F3E8DE]">
                      <h4 className="font-serif font-bold text-sm text-[#3A2E2B]">Personal Information</h4>
                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Full Name</label>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Email Address</label>
                        <input
                          type="email"
                          disabled
                          value={user.email}
                          className="w-full p-2.5 bg-gray-50 border border-[#E8DCD5] rounded-xl text-xs text-[#8C7A75] cursor-not-allowed"
                        />
                      </div>
                      <button
                        type="submit"
                        className="py-2.5 px-5 bg-[#D96B84] hover:bg-[#C25870] text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                      >
                        Update Profile
                      </button>
                    </form>

                    <div className="pt-4 border-t border-[#FEBBCC]/30 flex justify-between items-center">
                      <span className="text-xs text-[#8C7A75]">Need to exit your account session?</span>
                      <button
                        onClick={() => {
                          onClose();
                          signOut();
                        }}
                        className="py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <LogOut size={14} /> Sign Out of Account
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
