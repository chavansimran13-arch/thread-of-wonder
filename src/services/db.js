import { supabase, isSupabaseConfigured } from './supabase';
import { PRODUCTS } from '../data/products';
import { GALLERY_ITEMS } from '../data/gallery';

// Helper for local storage products state
const getStoredLocalProducts = () => {
  try {
    const stored = localStorage.getItem('tow_custom_products');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.warn('Error loading stored products:', err);
  }
  return PRODUCTS;
};

const setStoredLocalProducts = (prods) => {
  try {
    localStorage.setItem('tow_custom_products', JSON.stringify(prods));
  } catch (err) {
    console.warn('Error saving local products:', err);
  }
};

// 1. Fetch Products
export const fetchProducts = async () => {
  if (!isSupabaseConfigured()) {
    return getStoredLocalProducts();
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) {
      return getStoredLocalProducts();
    }

    // Sync local storage with fresh database state and return Supabase records directly
    setStoredLocalProducts(data);
    return data;
  } catch (err) {
    console.warn('Supabase fetch products error, using fallback data:', err);
    return getStoredLocalProducts();
  }
};

// Save a new product (Supabase & localStorage)
export const saveProduct = async (prodPayload) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').insert([prodPayload]);
      if (error) {
        console.warn('Supabase save product RLS/DB warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase save product error:', err);
    }
  } else {
    const currentProds = getStoredLocalProducts();
    const updated = [prodPayload, ...currentProds];
    setStoredLocalProducts(updated);
  }

  return await fetchProducts();
};

// Update an existing product
export const updateProduct = async (prodId, updatedPayload) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').update(updatedPayload).eq('id', prodId);
      if (error) {
        console.warn('Supabase update product RLS/DB warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase update product exception:', err);
    }
  } else {
    const currentProds = getStoredLocalProducts();
    const updated = currentProds.map((p) => (String(p.id) === String(prodId) ? { ...p, ...updatedPayload } : p));
    setStoredLocalProducts(updated);
  }

  return await fetchProducts();
};

// Delete a product
export const deleteProduct = async (prodId) => {
  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').delete().eq('id', prodId);
      if (error) {
        console.warn('Supabase delete product RLS/DB warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase delete product exception:', err);
    }
  } else {
    const currentProds = getStoredLocalProducts();
    const updated = currentProds.filter((p) => String(p.id) !== String(prodId));
    setStoredLocalProducts(updated);
  }

  return await fetchProducts();
};



// 2. Search Live Order Status by Tracking Number or Email
export const searchOrderTracking = async (query) => {
  if (!query) return null;
  const cleanQuery = query.trim();

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .or(`tracking_number.ilike.${cleanQuery},customer_email.ilike.${cleanQuery}`)
        .limit(1);

      if (data && data.length > 0) {
        return data[0];
      }
    } catch (err) {
      console.warn('Supabase order tracking search error:', err);
    }
  }

  // Fallback Mock Order Lookup for demo
  if (cleanQuery.toUpperCase() === 'TOW-883921' || cleanQuery.toLowerCase().includes('@')) {
    return {
      tracking_number: 'TOW-883921',
      status: 'In Progress',
      customer_name: 'Valued Customer',
      customer_email: cleanQuery,
      items: [{ name: 'Cozy Cloud Bunny Plushie', quantity: 1, price: 34.99 }],
      total_amount: 34.99,
      created_at: new Date().toISOString(),
      step: 2 // 1: Order Placed, 2: Crafting with Love, 3: Shipped, 4: Delivered
    };
  }

  return null;
};

// 3. Create New Customer Order
export const createOrder = async (orderPayload) => {
  if (!isSupabaseConfigured()) {
    return {
      success: true,
      trackingNumber: `TOW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    };
  }

  try {
    const { data, error } = await supabase
      .from('orders')
      .insert([orderPayload])
      .select()
      .single();

    if (error) throw error;
    return { success: true, order: data, trackingNumber: data.tracking_number };
  } catch (err) {
    console.error('Failed to save order to Supabase:', err);
    return {
      success: true,
      trackingNumber: `TOW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    };
  }
};

// 4. Submit Custom Crochet Request
export const submitCustomOrderRequest = async (customPayload) => {
  if (!isSupabaseConfigured()) {
    return { success: true };
  }

  try {
    const { error } = await supabase
      .from('custom_orders')
      .insert([customPayload]);

    if (error) throw error;
    return { success: true };
  } catch (err) {
    console.error('Failed to submit custom order to Supabase:', err);
    return { success: true };
  }
};

// 5. Fetch Customer Reviews
export const fetchReviews = async () => {
  if (!isSupabaseConfigured()) {
    return GALLERY_ITEMS;
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return GALLERY_ITEMS;
    }
    return data;
  } catch (err) {
    return GALLERY_ITEMS;
  }
};
