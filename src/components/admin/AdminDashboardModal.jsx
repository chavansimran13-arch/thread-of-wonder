import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Palette, Plus, RefreshCw, CheckCircle2, Clock, Truck, ShieldCheck, Tag, Eye, Lock } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import { fetchProducts } from '../../services/db';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboardModal({ isOpen, onClose }) {
  const { isAdmin, user } = useAuth();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'custom', 'products'
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // New Product Form state
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'flower-bouquets',
    price: '',
    badge: 'Artisan Pick',
    image: '',
    description: ''
  });

  const [prodSuccess, setProdSuccess] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadAdminData();
    }
  }, [isOpen, activeTab]);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured()) {
        if (activeTab === 'orders') {
          const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
          setOrders(data || []);
        } else if (activeTab === 'custom') {
          const { data } = await supabase.from('custom_orders').select('*').order('created_at', { ascending: false });
          setCustomRequests(data || []);
        } else if (activeTab === 'products') {
          const prods = await fetchProducts();
          setProducts(prods || []);
        }
      } else {
        // Mock fallback data for previewing admin features
        setOrders([
          {
            id: 'ord-101',
            tracking_number: 'TOW-883921',
            customer_name: 'Aarav Sharma',
            customer_email: 'aarav@example.com',
            total_amount: 1899,
            status: 'Processing',
            created_at: new Date().toISOString()
          }
        ]);
        setCustomRequests([
          {
            id: 'cust-201',
            item_type: 'Birthday Gift Bouquet',
            yarn_color: 'Pastel Rose & Cream',
            notes: 'Budget: ₹2000',
            status: 'Pending Quote',
            customer_email: 'custom@example.com'
          }
        ]);
      }
    } catch (err) {
      console.warn('Admin load data error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    if (isSupabaseConfigured()) {
      await supabase.from('orders').update({ status: newStatus }).eq('id', orderId);
    }
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) return;

    const prodPayload = {
      name: newProd.name,
      category: newProd.category,
      price: parseFloat(newProd.price),
      badge: newProd.badge,
      images: [newProd.image || 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=800'],
      description: newProd.description || 'Handcrafted with love.',
      in_stock: true,
      rating: 5.0
    };

    if (isSupabaseConfigured()) {
      await supabase.from('products').insert([prodPayload]);
    }

    setProducts([prodPayload, ...products]);
    setProdSuccess('New handcrafted product added to store catalog!');
    setNewProd({ name: '', category: 'flower-bouquets', price: '', badge: 'Artisan Pick', image: '', description: '' });
    setTimeout(() => setProdSuccess(''), 3000);
  };

  if (!isOpen) return null;

  if (!isAdmin) {
    return (
      <AnimatePresence>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-md p-8 bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC] text-center space-y-4"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 text-[#8C7A75] hover:text-[#3A2E2B] rounded-full"
            >
              <X size={20} />
            </button>

            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Lock size={32} />
            </div>

            <h3 className="text-2xl font-serif font-bold text-[#3A2E2B]">Access Denied</h3>
            <p className="text-xs text-[#8C7A75] leading-relaxed">
              The Artisan Portal is restricted exclusively to store owners and administrators.
              {user ? ` (${user.email} is not authorized)` : ' Please sign in with an admin account.'}
            </p>

            <button
              onClick={onClose}
              className="w-full py-3 bg-[#D96B84] text-white font-bold text-xs rounded-xl shadow-md"
            >
              Back to Store
            </button>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="relative w-full max-w-4xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden my-6"
        >
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-[#FFEECC]/60 to-[#FFF5F7] border-b border-[#FEBBCC]/30 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-[#FEBBCC]/30 rounded-2xl text-[#D96B84]">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-serif font-bold text-[#3A2E2B]">Artisan Portal</h2>
                <p className="text-xs text-[#8C7A75]">Manage Customer Orders, Custom Studio Requests & Store Inventory</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-[#8C7A75] hover:text-[#3A2E2B] rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-[#FEBBCC]/20 px-6 pt-3 bg-[#FFFDF9]">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center space-x-2 py-3 px-5 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'orders'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Package size={16} />
              <span>Customer Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('custom')}
              className={`flex items-center space-x-2 py-3 px-5 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'custom'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Palette size={16} />
              <span>Custom Design Requests</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`flex items-center space-x-2 py-3 px-5 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'products'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Plus size={16} />
              <span>Add / Manage Products</span>
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-8 max-h-[70vh] overflow-y-auto">
            {isLoading ? (
              <div className="py-12 text-center text-[#8C7A75]">
                <RefreshCw size={28} className="animate-spin mx-auto mb-2 text-[#D96B84]" />
                <p className="text-xs font-semibold">Loading live database records...</p>
              </div>
            ) : (
              <>
                {/* TAB 1: CUSTOMER ORDERS */}
                {activeTab === 'orders' && (
                  <div className="space-y-4">
                    {orders.length === 0 ? (
                      <div className="p-8 text-center text-[#8C7A75] border border-dashed border-[#FEBBCC] rounded-2xl">
                        No orders recorded yet. Completed checkout orders will appear here automatically!
                      </div>
                    ) : (
                      orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-5 bg-white border border-[#F3E8DE] rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-mono font-bold text-sm text-[#D96B84]">
                                {ord.tracking_number || ord.id}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-[#FFEECC] text-[#3A2E2B]">
                                ₹{ord.total_amount}
                              </span>
                            </div>
                            <p className="text-xs text-[#3A2E2B] font-medium">
                              Customer: <strong>{ord.customer_name}</strong> ({ord.customer_email})
                            </p>
                            <p className="text-[11px] text-[#8C7A75]">
                              Placed: {new Date(ord.created_at || Date.now()).toLocaleString()}
                            </p>
                          </div>

                          <div className="flex items-center space-x-2">
                            <label className="text-xs text-[#8C7A75] font-semibold">Status:</label>
                            <select
                              value={ord.status || 'Processing'}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                              className="px-3 py-1.5 bg-[#FFFDF9] border border-[#E8DCD5] rounded-xl text-xs font-bold text-[#3A2E2B]"
                            >
                              <option value="Processing">Processing</option>
                              <option value="In Progress">Crafting In Progress</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 2: CUSTOM DESIGN REQUESTS */}
                {activeTab === 'custom' && (
                  <div className="space-y-4">
                    {customRequests.length === 0 ? (
                      <div className="p-8 text-center text-[#8C7A75] border border-dashed border-[#FEBBCC] rounded-2xl">
                        No custom crochet requests submitted yet.
                      </div>
                    ) : (
                      customRequests.map((req) => (
                        <div key={req.id} className="p-5 bg-white border border-[#F3E8DE] rounded-2xl space-y-2">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-sm text-[#3A2E2B]">{req.item_type}</h4>
                            <span className="text-xs px-2 py-0.5 bg-[#FEBBCC]/40 text-[#3A2E2B] font-bold rounded-full">
                              {req.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#5A4B46]">Colors: {req.yarn_color}</p>
                          {req.custom_text && (
                            <p className="text-xs text-[#8C7A75] italic">"{req.custom_text}"</p>
                          )}
                          {req.reference_image_url && (
                            <a
                              href={req.reference_image_url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-[#D96B84] hover:underline font-semibold"
                            >
                              <Eye size={14} /> View Reference Photo
                            </a>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* TAB 3: ADD NEW PRODUCT FORM */}
                {activeTab === 'products' && (
                  <div className="space-y-6">
                    {prodSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
                        <CheckCircle2 size={16} /> {prodSuccess}
                      </div>
                    )}

                    <form onSubmit={handleAddProductSubmit} className="space-y-4 bg-white p-6 rounded-2xl border border-[#F3E8DE]">
                      <h4 className="font-serif font-bold text-base text-[#3A2E2B]">Add New Crochet Item to Shop</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Item Title</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Vintage Daisy Hair Clip"
                            value={newProd.name}
                            onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                            className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Price (₹)</label>
                          <input
                            type="number"
                            required
                            placeholder="1299"
                            value={newProd.price}
                            onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                            className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Category</label>
                          <select
                            value={newProd.category}
                            onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                            className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                          >
                            <option value="flower-bouquets">Flower Bouquets</option>
                            <option value="plushies">Cute Plushies</option>
                            <option value="wearables">Bags & Wearables</option>
                            <option value="home-decor">Home Decor & Coasters</option>
                            <option value="keychains">Keychains & Accessories</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Badge Tag</label>
                          <input
                            type="text"
                            placeholder="Artisan Pick / New Arrival"
                            value={newProd.badge}
                            onChange={(e) => setNewProd({ ...newProd, badge: e.target.value })}
                            className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Image URL</label>
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={newProd.image}
                          onChange={(e) => setNewProd({ ...newProd, image: e.target.value })}
                          className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Description</label>
                        <textarea
                          rows="2"
                          placeholder="Describe materials, yarn type, and care instructions..."
                          value={newProd.description}
                          onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                          className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="py-3 px-6 bg-[#D96B84] hover:bg-[#C25870] text-white font-bold text-sm rounded-xl shadow-md shadow-[#D96B84]/20 transition-all"
                      >
                        Publish Product to Live Store
                      </button>
                    </form>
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
