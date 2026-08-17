import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Package, Palette, Plus, RefreshCw, CheckCircle2, Clock, Truck, ShieldCheck, Tag, Eye, Lock, Upload, Image as ImageIcon, Trash2, Edit3, Camera, Check } from 'lucide-react';
import { fetchProducts, saveProduct, updateProduct, deleteProduct, getLeadArtisanPhoto, saveLeadArtisanPhoto, DEFAULT_LEAD_ARTISAN_PHOTO } from '../../services/db';
import { uploadProductImage } from '../../services/storage';
import { PRODUCT_CATEGORIES } from '../../data/categories';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboardModal({ isOpen, onClose, initialProductToEdit = null, initialTab = 'orders' }) {
  const { isAdmin, user } = useAuth();
  const [activeTab, setActiveTab] = useState(initialTab); // 'orders', 'custom', 'products'
  const [orders, setOrders] = useState([]);
  const [customRequests, setCustomRequests] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');

  // New Product Form state
  // New Product Form state
  const [newProd, setNewProd] = useState({
    name: '',
    categories: ['flower-bouquets'],
    category: 'flower-bouquets',
    originalPrice: '',
    discountPercent: '',
    price: '',
    badge: 'Artisan Pick',
    image: '',
    description: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  // Edit Product state
  const [editingProd, setEditingProd] = useState(null);
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState('');

  const [prodSuccess, setProdSuccess] = useState('');

  // Price calculator helpers for New Product Form
  const handleNewProdActualPriceChange = (val) => {
    const orig = val;
    const disc = newProd.discountPercent;
    let computedPrice = newProd.price;
    if (orig !== '' && disc !== '' && !isNaN(disc)) {
      computedPrice = Math.max(0, Math.round(Number(orig) * (1 - Number(disc) / 100)));
    } else if (orig !== '' && (!newProd.price || newProd.discountPercent === '0')) {
      computedPrice = orig;
    }
    setNewProd({
      ...newProd,
      originalPrice: orig,
      price: computedPrice
    });
  };

  const handleNewProdDiscountChange = (val) => {
    const disc = val;
    const orig = newProd.originalPrice || newProd.price;
    let computedPrice = newProd.price;
    if (orig !== '' && disc !== '' && !isNaN(disc)) {
      computedPrice = Math.max(0, Math.round(Number(orig) * (1 - Number(disc) / 100)));
    }
    setNewProd({
      ...newProd,
      originalPrice: orig || computedPrice,
      discountPercent: disc,
      price: computedPrice
    });
  };

  const handleNewProdSellingPriceChange = (val) => {
    const sell = val;
    const orig = newProd.originalPrice;
    let computedDisc = newProd.discountPercent;
    if (orig && Number(orig) > Number(sell) && Number(orig) > 0) {
      computedDisc = Math.round(((Number(orig) - Number(sell)) / Number(orig)) * 100);
    }
    setNewProd({
      ...newProd,
      price: sell,
      discountPercent: computedDisc
    });
  };

  const handleEditProdActualPriceChange = (val) => {
    if (!editingProd) return;
    const orig = val;
    const disc = editingProd.discountPercent !== undefined ? editingProd.discountPercent : 0;
    let computedPrice = editingProd.price;
    if (orig !== '' && disc !== '' && !isNaN(disc)) {
      computedPrice = Math.max(0, Math.round(Number(orig) * (1 - Number(disc) / 100)));
    } else if (orig !== '' && (!editingProd.price || disc === 0)) {
      computedPrice = orig;
    }
    setEditingProd({
      ...editingProd,
      originalPrice: orig,
      price: computedPrice
    });
  };

  const handleEditProdDiscountChange = (val) => {
    if (!editingProd) return;
    const disc = val;
    const orig = editingProd.originalPrice || editingProd.price;
    let computedPrice = editingProd.price;
    if (orig !== '' && disc !== '' && !isNaN(disc)) {
      computedPrice = Math.max(0, Math.round(Number(orig) * (1 - Number(disc) / 100)));
    }
    setEditingProd({
      ...editingProd,
      originalPrice: orig || computedPrice,
      discountPercent: disc,
      price: computedPrice
    });
  };

  const handleEditProdSellingPriceChange = (val) => {
    if (!editingProd) return;
    const sell = val;
    const orig = editingProd.originalPrice;
    let computedDisc = editingProd.discountPercent;
    if (orig && Number(orig) > Number(sell) && Number(orig) > 0) {
      computedDisc = Math.round(((Number(orig) - Number(sell)) / Number(orig)) * 100);
    }
    setEditingProd({
      ...editingProd,
      price: sell,
      discountPercent: computedDisc
    });
  };

  // Lead Artisan Photo state
  const [artisanPhotoUrl, setArtisanPhotoUrl] = useState(getLeadArtisanPhoto());
  const [artisanPhotoFile, setArtisanPhotoFile] = useState(null);
  const [artisanPhotoPreview, setArtisanPhotoPreview] = useState('');
  const [isArtisanUploading, setIsArtisanUploading] = useState(false);
  const [artisanSuccess, setArtisanSuccess] = useState('');

  const handleArtisanPhotoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setArtisanPhotoFile(file);
      setArtisanPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSaveArtisanPhoto = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsArtisanUploading(true);
    let finalUrl = artisanPhotoPreview || artisanPhotoUrl;

    if (artisanPhotoFile) {
      const uploadedUrl = await uploadProductImage(artisanPhotoFile);
      if (uploadedUrl) {
        finalUrl = uploadedUrl;
      }
    }

    if (finalUrl) {
      saveLeadArtisanPhoto(finalUrl);
      setArtisanPhotoUrl(finalUrl);
      setArtisanPhotoFile(null);
      setArtisanPhotoPreview('');
      setArtisanSuccess('Lead Artisan Photo updated successfully across the site!');
      setTimeout(() => setArtisanSuccess(''), 4000);
    }
    setIsArtisanUploading(false);
  };


  const validCategories = PRODUCT_CATEGORIES.filter((c) => c.id !== 'all');

  const toggleNewProdCategory = (catId) => {
    const current = newProd.categories && newProd.categories.length > 0 ? newProd.categories : [newProd.category || 'flower-bouquets'];
    let updated;
    if (current.includes(catId)) {
      if (current.length === 1) return; // Keep at least 1 category
      updated = current.filter((c) => c !== catId);
    } else {
      updated = [...current, catId];
    }
    setNewProd({
      ...newProd,
      categories: updated,
      category: updated[0] || catId
    });
  };

  const toggleEditingProdCategory = (catId) => {
    if (!editingProd) return;
    const current = Array.isArray(editingProd.categories) && editingProd.categories.length > 0
      ? editingProd.categories
      : [editingProd.category || 'flower-bouquets'];
    let updated;
    if (current.includes(catId)) {
      if (current.length === 1) return; // Keep at least 1 category
      updated = current.filter((c) => c !== catId);
    } else {
      updated = [...current, catId];
    }
    setEditingProd({
      ...editingProd,
      categories: updated,
      category: updated[0] || catId
    });
  };

  // Handle initial tab setup when modal opens or edit product is selected
  useEffect(() => {
    if (isOpen) {
      if (initialProductToEdit) {
        setActiveTab('products');
        const initCats = Array.isArray(initialProductToEdit.categories) && initialProductToEdit.categories.length > 0
          ? initialProductToEdit.categories
          : [initialProductToEdit.category || 'flower-bouquets'];
        const orig = initialProductToEdit.originalPrice || initialProductToEdit.original_price || initialProductToEdit.price || '';
        const sell = initialProductToEdit.price || '';
        const disc = (orig && sell && Number(orig) > Number(sell)) ? Math.round(((Number(orig) - Number(sell)) / Number(orig)) * 100) : 0;
        setEditingProd({
          ...initialProductToEdit,
          originalPrice: orig,
          discountPercent: disc,
          price: sell,
          categories: initCats,
          category: initCats[0]
        });
        setEditPreview(initialProductToEdit.images?.[0] || '');
      } else {
        setActiveTab(initialTab || 'orders');
      }
    }
  }, [isOpen, initialProductToEdit, initialTab]);

  // Load data for the currently selected activeTab
  useEffect(() => {
    if (isOpen) {
      loadAdminData();
    }
  }, [isOpen, activeTab]);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'orders') {
        const res = await fetch('/api/orders');
        if (res.ok) {
          const data = await res.json();
          setOrders(data || []);
        }
      } else if (activeTab === 'custom') {
        const res = await fetch('/api/custom-orders');
        if (res.ok) {
          const data = await res.json();
          setCustomRequests(data || []);
        }
      } else if (activeTab === 'products') {
        const prods = await fetchProducts();
        setProducts(prods || []);
      }

      if (!isSupabaseConfigured()) {
        if (orders.length === 0) {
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
        }
        if (customRequests.length === 0) {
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditFile(file);
      const url = URL.createObjectURL(file);
      setEditPreview(url);
    }
  };

  const handleAddProductSubmit = async (e) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) return;

    setIsUploading(true);
    let finalImageUrl = newProd.image;

    try {
      if (selectedFile) {
        const uploadedUrl = await uploadProductImage(selectedFile);
        if (uploadedUrl) {
          finalImageUrl = uploadedUrl;
        }
      }

      if (!finalImageUrl) {
        finalImageUrl = '';
      }

      const cats = newProd.categories && newProd.categories.length > 0 ? newProd.categories : [newProd.category || 'flower-bouquets'];
      const sellingPriceVal = parseFloat(newProd.price || 0);
      const actualPriceVal = newProd.originalPrice ? parseFloat(newProd.originalPrice) : sellingPriceVal;

      const prodPayload = {
        id: `tow-p-${Date.now()}`,
        name: newProd.name,
        categories: cats,
        category: cats[0],
        price: sellingPriceVal,
        original_price: actualPriceVal,
        originalPrice: actualPriceVal,
        badge: newProd.badge || 'Artisan Pick',
        images: [finalImageUrl],
        description: newProd.description || 'Handcrafted with premium milk cotton yarn.',
        in_stock: true,
        inStock: true,
        rating: 5.0,
        reviewsCount: 1
      };

      const saved = await saveProduct(prodPayload);
      if (Array.isArray(saved)) {
        setProducts(saved);
      }
      setProdSuccess(`Added "${newProd.name}" under ${cats.map(id => validCategories.find(c => c.id === id)?.name || id).join(', ')}!`);
      setNewProd({ name: '', categories: ['flower-bouquets'], category: 'flower-bouquets', originalPrice: '', discountPercent: '', price: '', badge: 'Artisan Pick', image: '', description: '' });
      setSelectedFile(null);
      setImagePreview('');
      setTimeout(() => setProdSuccess(''), 4000);
    } catch (err) {
      alert(`Error saving product to MongoDB: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateProductSubmit = async (e) => {
    e.preventDefault();
    if (!editingProd) return;

    setIsUploading(true);
    let finalImageUrl = editPreview || editingProd.images?.[0] || '';

    try {
      if (editFile) {
        const uploadedUrl = await uploadProductImage(editFile);
        if (uploadedUrl) {
          finalImageUrl = uploadedUrl;
        }
      }

      if (!finalImageUrl) {
        finalImageUrl = '';
      }

      const editCats = Array.isArray(editingProd.categories) && editingProd.categories.length > 0
        ? editingProd.categories
        : [editingProd.category || 'flower-bouquets'];

      const sellingPriceVal = parseFloat(editingProd.price || 0);
      const actualPriceVal = editingProd.originalPrice ? parseFloat(editingProd.originalPrice) : sellingPriceVal;

      const updatedPayload = {
        name: editingProd.name,
        categories: editCats,
        category: editCats[0],
        price: sellingPriceVal,
        original_price: actualPriceVal,
        originalPrice: actualPriceVal,
        badge: editingProd.badge || 'Artisan Pick',
        images: [finalImageUrl],
        description: editingProd.description || '',
        in_stock: editingProd.inStock !== false,
        inStock: editingProd.inStock !== false
      };

      const updatedList = await updateProduct(editingProd.id, updatedPayload);
      if (Array.isArray(updatedList)) {
        setProducts(updatedList);
      }
      setEditingProd(null);
      setEditFile(null);
      setEditPreview('');
      setProdSuccess(`Updated "${editingProd.name}" successfully in MongoDB!`);
      setTimeout(() => setProdSuccess(''), 4000);
    } catch (err) {
      alert(`Error updating product in MongoDB: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProduct = async (prodId, prodName) => {
    if (window.confirm(`Are you sure you want to delete "${prodName}"?`)) {
      try {
        const updatedList = await deleteProduct(prodId);
        if (Array.isArray(updatedList)) {
          setProducts(updatedList);
        }
        setProdSuccess(`Deleted "${prodName}" from shop catalog.`);
        setTimeout(() => setProdSuccess(''), 4000);
      } catch (err) {
        alert(`Error deleting product from MongoDB: ${err.message}`);
      }
    }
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

            <button
              onClick={() => setActiveTab('artisan')}
              className={`flex items-center space-x-2 py-3 px-5 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'artisan'
                  ? 'border-[#D96B84] text-[#D96B84]'
                  : 'border-transparent text-[#8C7A75] hover:text-[#3A2E2B]'
              }`}
            >
              <Camera size={16} />
              <span>Lead Artisan Photo</span>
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

                {/* TAB 3: ADD NEW PRODUCT & MANAGE CATALOG */}
                {activeTab === 'products' && (
                  <div className="space-y-8">
                    {prodSuccess && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2 shadow-xs">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        <span>{prodSuccess}</span>
                      </div>
                    )}

                    {/* EDIT MODAL POPUP */}
                    {editingProd && (
                      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="relative w-full max-w-lg p-6 bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC] my-8 space-y-4 max-h-[90vh] overflow-y-auto"
                        >
                          <div className="flex justify-between items-center border-b border-[#FEBBCC]/30 pb-3">
                            <h4 className="font-serif font-bold text-base text-[#3A2E2B] flex items-center gap-2">
                              <Edit3 size={18} className="text-[#D96B84]" />
                              Edit Product: "{editingProd.name}"
                            </h4>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProd(null);
                                setEditFile(null);
                                setEditPreview('');
                              }}
                              className="p-1.5 text-[#8C7A75] hover:text-[#3A2E2B] rounded-full hover:bg-black/5"
                            >
                              <X size={20} />
                            </button>
                          </div>

                          <form onSubmit={handleUpdateProductSubmit} className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Product Title *</label>
                              <input
                                type="text"
                                required
                                value={editingProd.name}
                                onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                                className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                              />
                            </div>

                            {/* Pricing & Discount Calculator */}
                            <div className="p-3.5 bg-[#FFFDF9] rounded-2xl border border-[#F3E8DE] space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-[#3A2E2B]">Pricing & Discount</label>
                                {editingProd.originalPrice && editingProd.price && (
                                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                    Selling Price: ₹{editingProd.price} {editingProd.discountPercent > 0 ? `(${editingProd.discountPercent}% OFF)` : ''}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <div>
                                  <label className="block text-[11px] font-semibold text-[#5A4B46] mb-1">Actual MRP (₹)</label>
                                  <input
                                    type="number"
                                    placeholder="e.g. 2299"
                                    value={editingProd.originalPrice || ''}
                                    onChange={(e) => handleEditProdActualPriceChange(e.target.value)}
                                    className="w-full p-2 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-[#5A4B46] mb-1">Discount (%)</label>
                                  <input
                                    type="number"
                                    min="0"
                                    max="99"
                                    placeholder="e.g. 20"
                                    value={editingProd.discountPercent !== undefined ? editingProd.discountPercent : ''}
                                    onChange={(e) => handleEditProdDiscountChange(e.target.value)}
                                    className="w-full p-2 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[11px] font-bold text-[#D96B84] mb-1">Selling Price (₹) *</label>
                                  <input
                                    type="number"
                                    required
                                    placeholder="e.g. 1899"
                                    value={editingProd.price || ''}
                                    onChange={(e) => handleEditProdSellingPriceChange(e.target.value)}
                                    className="w-full p-2 bg-white border-2 border-[#FEBBCC] rounded-xl text-xs font-bold text-[#D96B84] focus:border-[#D96B84] focus:outline-none"
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Badge Tag</label>
                                <input
                                  type="text"
                                  value={editingProd.badge || ''}
                                  onChange={(e) => setEditingProd({ ...editingProd, badge: e.target.value })}
                                  className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-xs font-bold text-[#3A2E2B] flex items-center justify-between">
                                  <span>Select Category Tag(s) *</span>
                                  <span className="text-[11px] text-[#D96B84] font-semibold bg-[#FFF5F7] px-2.5 py-0.5 rounded-full border border-[#FEBBCC]">
                                    {((editingProd?.categories && editingProd.categories.length > 0) ? editingProd.categories : (editingProd?.category ? [editingProd.category] : [])).length} Selected
                                  </span>
                                </label>
                                <div className="flex flex-wrap gap-1.5 p-2.5 bg-white border border-[#E8DCD5] rounded-2xl max-h-36 overflow-y-auto">
                                  {validCategories.map((cat) => {
                                    const selectedCats = editingProd?.categories || (editingProd?.category ? [editingProd.category] : []);
                                    const isSelected = selectedCats.includes(cat.id);
                                    return (
                                      <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => toggleEditingProdCategory(cat.id)}
                                        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 border cursor-pointer ${
                                          isSelected
                                            ? 'bg-[#D96B84] text-white border-[#D96B84] shadow-xs'
                                            : 'bg-[#FFFDF9] text-[#5A4B46] border-[#E8DCD5] hover:bg-[#FFEECC]/50'
                                        }`}
                                      >
                                        <span>{cat.icon}</span>
                                        <span>{cat.name}</span>
                                        {isSelected && <Check size={12} className="stroke-[3]" />}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* Photo Upload & Replacement */}
                            <div className="space-y-3 p-4 bg-[#FFFDF9] rounded-2xl border border-[#F3E8DE]">
                              <label className="block text-xs font-bold text-[#3A2E2B] flex items-center gap-1.5">
                                <Camera size={16} className="text-[#D96B84]" />
                                Product Photo
                              </label>

                              <div className="flex items-center gap-3">
                                {(editPreview || editingProd.images?.[0]) && (
                                  <div className="relative shrink-0 group">
                                    <img
                                      src={editPreview || editingProd.images?.[0]}
                                      alt="Product preview"
                                      className="w-16 h-16 object-cover rounded-2xl border-2 border-[#FEBBCC]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditPreview('');
                                        setEditFile(null);
                                        setEditingProd({ ...editingProd, images: [] });
                                      }}
                                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition-all cursor-pointer"
                                      title="Vanish & Delete Photo"
                                    >
                                      <X size={12} />
                                    </button>
                                  </div>
                                )}
                                <div className="flex-1 space-y-2">
                                  <label className="cursor-pointer flex items-center justify-center gap-2 p-2.5 bg-white border border-dashed border-[#D96B84] rounded-xl hover:bg-[#FFF5F7] transition-all text-xs font-bold text-[#D96B84]">
                                    <Upload size={15} />
                                    {editFile ? editFile.name : 'Choose Photo from PC'}
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={handleEditFileChange}
                                      className="hidden"
                                    />
                                  </label>

                                  <input
                                    type="text"
                                    placeholder="Or Image URL / local path e.g. /images/products/photo.jpg"
                                    value={editPreview || editingProd.images?.[0] || ''}
                                    onChange={(e) => {
                                      setEditPreview(e.target.value);
                                      setEditingProd({ ...editingProd, images: [e.target.value] });
                                    }}
                                    className="w-full p-2 bg-white border border-[#E8DCD5] rounded-lg text-xs text-[#3A2E2B]"
                                  />
                                </div>
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Description</label>
                              <textarea
                                rows="2"
                                value={editingProd.description || ''}
                                onChange={(e) => setEditingProd({ ...editingProd, description: e.target.value })}
                                className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                              />
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-[#FEBBCC]/30">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProd(null);
                                  setEditFile(null);
                                  setEditPreview('');
                                }}
                                className="px-4 py-2 bg-white border border-[#E8DCD5] text-[#8C7A75] text-xs font-bold rounded-xl hover:bg-gray-50"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={isUploading}
                                className="px-5 py-2 bg-[#D96B84] hover:bg-[#C25870] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2"
                              >
                                {isUploading ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={15} />}
                                Save Changes
                              </button>
                            </div>
                          </form>
                        </motion.div>
                      </div>
                    )}


                    {/* ADD NEW PRODUCT FORM */}
                    <form onSubmit={handleAddProductSubmit} className="space-y-4 bg-white p-6 rounded-3xl border border-[#F3E8DE] shadow-xs">
                      <div className="flex items-center justify-between border-b border-[#FEBBCC]/20 pb-3">
                        <h4 className="font-serif font-bold text-base text-[#3A2E2B] flex items-center gap-2">
                          <Plus size={18} className="text-[#D96B84]" />
                          Add New Handcrafted Creation
                        </h4>
                        <span className="text-[11px] text-[#8C7A75] bg-[#FFEECC] px-2.5 py-1 rounded-full font-bold">
                          Upload Photo & Select Section
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Product Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Pink Daisy Bouquet"
                          value={newProd.name}
                          onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                          className="w-full p-2.5 bg-[#FFFDF9] border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                        />
                      </div>

                      {/* Pricing & Discount Calculator */}
                      <div className="p-3.5 bg-[#FFFDF9] rounded-2xl border border-[#F3E8DE] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-bold text-[#3A2E2B]">Pricing & Discount Calculator</label>
                          {newProd.originalPrice && newProd.price && (
                            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              Calculated Price: ₹{newProd.price} {newProd.discountPercent > 0 ? `(${newProd.discountPercent}% OFF)` : ''}
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#5A4B46] mb-1">Actual MRP (₹)</label>
                            <input
                              type="number"
                              placeholder="e.g. 2299"
                              value={newProd.originalPrice}
                              onChange={(e) => handleNewProdActualPriceChange(e.target.value)}
                              className="w-full p-2 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-[#5A4B46] mb-1">Discount (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              placeholder="e.g. 20"
                              value={newProd.discountPercent}
                              onChange={(e) => handleNewProdDiscountChange(e.target.value)}
                              className="w-full p-2 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-[#D96B84] mb-1">Selling Price (₹) *</label>
                            <input
                              type="number"
                              required
                              placeholder="e.g. 1899"
                              value={newProd.price}
                              onChange={(e) => handleNewProdSellingPriceChange(e.target.value)}
                              className="w-full p-2 bg-white border-2 border-[#FEBBCC] rounded-xl text-xs font-bold text-[#D96B84] focus:border-[#D96B84] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Badge Tag</label>
                          <input
                            type="text"
                            placeholder="e.g. Artisan Choice / Bestseller"
                            value={newProd.badge}
                            onChange={(e) => setNewProd({ ...newProd, badge: e.target.value })}
                            className="w-full p-2.5 bg-[#FFFDF9] border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-xs font-bold text-[#3A2E2B] flex items-center justify-between">
                            <span>Assign Category Tag(s) *</span>
                            <span className="text-[11px] text-[#D96B84] font-semibold bg-[#FFF5F7] px-2.5 py-0.5 rounded-full border border-[#FEBBCC]">
                              {((newProd?.categories && newProd.categories.length > 0) ? newProd.categories : (newProd?.category ? [newProd.category] : [])).length} Selected
                            </span>
                          </label>
                          <div className="flex flex-wrap gap-1.5 p-2.5 bg-[#FFFDF9] border border-[#E8DCD5] rounded-2xl max-h-36 overflow-y-auto">
                            {validCategories.map((cat) => {
                              const newSelectedCats = newProd?.categories || (newProd?.category ? [newProd.category] : []);
                              const isSelected = newSelectedCats.includes(cat.id);
                              return (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => toggleNewProdCategory(cat.id)}
                                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 border cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#D96B84] text-white border-[#D96B84] shadow-xs'
                                      : 'bg-white text-[#5A4B46] border-[#E8DCD5] hover:bg-[#FFEECC]/50'
                                  }`}
                                >
                                  <span>{cat.icon}</span>
                                  <span>{cat.name}</span>
                                  {isSelected && <Check size={12} className="stroke-[3]" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Photo Upload Options */}
                      <div className="space-y-3 p-4 bg-[#FFFDF9] rounded-2xl border border-[#F3E8DE]">
                        <label className="block text-xs font-bold text-[#3A2E2B] flex items-center gap-1.5">
                          <Camera size={16} className="text-[#D96B84]" />
                          Upload Product Photo
                        </label>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                          {/* File upload input button */}
                          <label className="cursor-pointer flex items-center justify-center gap-2 p-3 bg-white border border-dashed border-[#D96B84] rounded-xl hover:bg-[#FFF5F7] transition-all text-xs font-bold text-[#D96B84]">
                            <Upload size={16} />
                            {selectedFile ? selectedFile.name : 'Choose Photo from PC'}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>

                          {/* Or image URL / local path */}
                          <input
                            type="text"
                            placeholder="Or enter Image URL / local path e.g. /images/products/photo.jpg"
                            value={newProd.image}
                            onChange={(e) => {
                              setNewProd({ ...newProd, image: e.target.value });
                              if (e.target.value) setImagePreview(e.target.value);
                            }}
                            className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B]"
                          />
                        </div>

                        {/* Image Preview */}
                        {(imagePreview || newProd.image) && (
                          <div className="flex items-center gap-3 pt-2">
                            <img
                              src={imagePreview || newProd.image}
                              alt="Uploaded photo preview"
                              className="w-20 h-20 object-cover rounded-2xl border-2 border-[#FEBBCC] shadow-xs"
                            />
                            <div className="text-xs text-[#8C7A75]">
                              <p className="font-bold text-[#3A2E2B]">Live Photo Preview</p>
                              <p className="text-[11px]">This photo will be displayed live in the shop!</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#5A4B46] mb-1">Description</label>
                        <textarea
                          rows="2"
                          placeholder="Describe materials, dimensions, yarn type, and care instructions..."
                          value={newProd.description}
                          onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                          className="w-full p-2.5 bg-[#FFFDF9] border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isUploading}
                        className="w-full py-3.5 bg-[#D96B84] hover:bg-[#C25870] text-white font-bold text-sm rounded-2xl shadow-md shadow-[#D96B84]/20 transition-all flex items-center justify-center gap-2"
                      >
                        {isUploading ? (
                          <>
                            <RefreshCw size={16} className="animate-spin" /> Uploading & Publishing...
                          </>
                        ) : (
                          <>
                            <Plus size={18} /> Publish Handcrafted Item to Shop
                          </>
                        )}
                      </button>
                    </form>

                    {/* EXISTING PRODUCTS CATALOG LIST */}
                    <div className="space-y-4 pt-4 border-t border-[#FEBBCC]/30">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <h4 className="font-serif font-bold text-base text-[#3A2E2B]">
                          Store Catalog Products ({products.length})
                        </h4>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Filter by title or section..."
                            value={catalogSearch}
                            onChange={(e) => setCatalogSearch(e.target.value)}
                            className="px-3 py-1.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none w-full sm:w-56"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {products
                          .filter((p) => {
                            if (!catalogSearch.trim()) return true;
                            const query = catalogSearch.toLowerCase();
                            return (
                              (p.name || '').toLowerCase().includes(query) ||
                              (p.category || '').toLowerCase().includes(query) ||
                              (p.badge || '').toLowerCase().includes(query)
                            );
                          })
                          .map((prod) => {
                            const prodCats = Array.isArray(prod.categories) && prod.categories.length > 0
                              ? prod.categories
                              : [prod.category || 'flower-bouquets'];
                            return (
                              <div
                                key={prod.id}
                                className="p-4 bg-white border border-[#F3E8DE] rounded-2xl shadow-xs flex items-center gap-4 hover:border-[#FEBBCC] transition-all"
                              >
                                <img
                                  src={prod.images?.[0] || ''}
                                  alt={prod.name}
                                  className="w-16 h-16 object-cover rounded-xl shrink-0 border border-[#FEBBCC]/40"
                                />
                                <div className="flex-1 min-w-0">
                                  <h5 className="font-bold text-xs text-[#3A2E2B] truncate">{prod.name}</h5>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {prodCats.map((cId) => {
                                      const cObj = PRODUCT_CATEGORIES.find((c) => c.id === cId);
                                      return (
                                        <span key={cId} className="text-[10px] bg-[#FFEECC] text-[#3A2E2B] px-1.5 py-0.5 rounded-full font-bold">
                                          {cObj?.icon || '🧶'} {cObj?.name || cId}
                                        </span>
                                      );
                                    })}
                                  </div>
                                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <span className="text-xs font-bold text-[#D96B84]">₹{prod.price}</span>
                                    {(prod.originalPrice || prod.original_price) && (prod.originalPrice || prod.original_price) > prod.price && (
                                      <>
                                        <span className="text-[11px] text-[#8C7A75] line-through">
                                          ₹{prod.originalPrice || prod.original_price}
                                        </span>
                                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                          {Math.round((((prod.originalPrice || prod.original_price) - prod.price) / (prod.originalPrice || prod.original_price)) * 100)}% OFF
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-col gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const orig = prod.originalPrice || prod.original_price || prod.price || '';
                                      const sell = prod.price || '';
                                      const disc = (orig && sell && Number(orig) > Number(sell)) ? Math.round(((Number(orig) - Number(sell)) / Number(orig)) * 100) : 0;
                                      setEditingProd({
                                        ...prod,
                                        originalPrice: orig,
                                        discountPercent: disc,
                                        price: sell,
                                        categories: prodCats,
                                        category: prodCats[0]
                                      });
                                      setEditPreview(prod.images?.[0] || '');
                                    }}
                                    className="p-2 text-[#D96B84] hover:bg-[#FFF5F7] rounded-xl transition-colors text-xs flex items-center gap-1 font-semibold"
                                    title="Edit Product or Replace Photo"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProduct(prod.id, prod.name)}
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-xs"
                                    title="Delete Product"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: LEAD ARTISAN PHOTO */}
                {activeTab === 'artisan' && (
                  <div className="space-y-6 bg-white p-6 rounded-3xl border border-[#F3E8DE] shadow-xs">
                    {artisanSuccess && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center gap-2 shadow-xs">
                        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        <span>{artisanSuccess}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between border-b border-[#FEBBCC]/20 pb-3">
                      <div>
                        <h4 className="font-serif font-bold text-base text-[#3A2E2B] flex items-center gap-2">
                          <Camera size={18} className="text-[#D96B84]" />
                          Lead Artisan & Founder Photo
                        </h4>
                        <p className="text-xs text-[#8C7A75] mt-0.5">
                          This photo is featured prominently on the homepage under "Behind Every Stitch"
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleSaveArtisanPhoto} className="space-y-5">
                      <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-[#FFFDF9] rounded-2xl border border-[#F3E8DE]">
                        <div className="relative shrink-0">
                          <img
                            src={artisanPhotoPreview || artisanPhotoUrl}
                            alt="Lead Artisan Preview"
                            className="w-28 h-36 object-cover rounded-2xl border-4 border-white shadow-md transform -rotate-1"
                          />
                          <span className="absolute -bottom-2 -right-2 bg-[#FFEECC] text-[#D96B84] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs border border-[#FEBBCC]">
                            Live Preview
                          </span>
                        </div>

                        <div className="flex-1 space-y-3 w-full">
                          <div>
                            <label className="block text-xs font-bold text-[#3A2E2B] mb-1.5">
                              Upload Photo File from Computer / PC
                            </label>
                            <label className="cursor-pointer flex items-center justify-center gap-2 p-3 bg-white border border-dashed border-[#D96B84] rounded-xl hover:bg-[#FFF5F7] transition-all text-xs font-bold text-[#D96B84]">
                              <Upload size={16} />
                              {artisanPhotoFile ? artisanPhotoFile.name : 'Choose Photo File...'}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleArtisanPhotoFileChange}
                                className="hidden"
                              />
                            </label>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#3A2E2B] mb-1">
                              Or Enter Direct Image URL
                            </label>
                            <input
                              type="url"
                              placeholder="https://images.unsplash.com/... or https://..."
                              value={artisanPhotoPreview || artisanPhotoUrl}
                              onChange={(e) => {
                                setArtisanPhotoPreview(e.target.value);
                                setArtisanPhotoUrl(e.target.value);
                              }}
                              className="w-full p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D96B84] focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#FEBBCC]/20">
                        <button
                          type="button"
                          onClick={() => {
                            saveLeadArtisanPhoto(DEFAULT_LEAD_ARTISAN_PHOTO);
                            setArtisanPhotoUrl(DEFAULT_LEAD_ARTISAN_PHOTO);
                            setArtisanPhotoPreview('');
                            setArtisanPhotoFile(null);
                            setArtisanSuccess('Reset to default photo!');
                            setTimeout(() => setArtisanSuccess(''), 3000);
                          }}
                          className="text-xs font-bold text-[#8C7A75] hover:text-[#D96B84] transition-colors cursor-pointer"
                        >
                          Reset to Default
                        </button>

                        <button
                          type="submit"
                          disabled={isArtisanUploading}
                          className="px-6 py-3 bg-[#D96B84] hover:bg-[#C25870] text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition-all cursor-pointer"
                        >
                          {isArtisanUploading ? (
                            <>
                              <RefreshCw size={14} className="animate-spin" /> Uploading Photo...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={15} /> Save & Apply Artisan Photo
                            </>
                          )}
                        </button>
                      </div>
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
