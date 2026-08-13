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
  const localProds = getStoredLocalProducts();
  if (!isSupabaseConfigured()) {
    return localProds;
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data) {
      return localProds;
    }

    // Merge Supabase products with local edits overriding stale database rows
    const localMap = new Map(localProds.map((lp) => [String(lp.id), lp]));
    const merged = data.map((sbProd) => {
      const localCopy = localMap.get(String(sbProd.id));
      if (localCopy) {
        return { ...sbProd, ...localCopy };
      }
      return sbProd;
    });

    const sbIds = new Set(data.map((p) => String(p.id)));
    localProds.forEach((lp) => {
      if (!sbIds.has(String(lp.id))) {
        merged.push(lp);
      }
    });

    return merged;
  } catch (err) {
    console.warn('Supabase fetch products error, using fallback data:', err);
    return localProds;
  }
};

// Save a new product (Supabase & localStorage)
export const saveProduct = async (prodPayload) => {
  let created = { ...prodPayload, id: prodPayload.id || `tow-custom-${Date.now()}` };
  let supabaseSuccess = false;

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.from('products').insert([prodPayload]).select().single();
      if (!error && data) {
        created = data;
        supabaseSuccess = true;
      } else if (error) {
        console.warn('Supabase save product RLS/DB warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase save product error:', err);
    }
  }

  // Update local storage copy
  const currentProds = getStoredLocalProducts();
  const exists = currentProds.some(p => String(p.id) === String(created.id));
  const updated = exists
    ? currentProds.map(p => String(p.id) === String(created.id) ? created : p)
    : [created, ...currentProds];
  setStoredLocalProducts(updated);

  if (isSupabaseConfigured() && supabaseSuccess) {
    return await fetchProducts();
  }
  return updated;
};

// Update an existing product
export const updateProduct = async (prodId, updatedPayload) => {
  let supabaseSuccess = false;

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').update(updatedPayload).eq('id', prodId);
      if (error) {
        console.warn('Supabase update product RLS/DB warning:', error.message);
      } else {
        supabaseSuccess = true;
      }
    } catch (err) {
      console.warn('Supabase update product exception:', err);
    }
  }

  const currentProds = getStoredLocalProducts();
  const exists = currentProds.some((p) => String(p.id) === String(prodId));
  let updated;
  if (exists) {
    updated = currentProds.map((p) => (String(p.id) === String(prodId) ? { ...p, ...updatedPayload } : p));
  } else {
    updated = [{ id: prodId, ...updatedPayload }, ...currentProds];
  }
  setStoredLocalProducts(updated);

  if (isSupabaseConfigured() && supabaseSuccess) {
    return await fetchProducts();
  }
  return updated;
};

// Delete a product
export const deleteProduct = async (prodId) => {
  let supabaseSuccess = false;

  if (isSupabaseConfigured()) {
    try {
      const { error } = await supabase.from('products').delete().eq('id', prodId);
      if (error) {
        console.warn('Supabase delete product RLS/DB warning:', error.message);
      } else {
        supabaseSuccess = true;
      }
    } catch (err) {
      console.warn('Supabase delete product exception:', err);
    }
  }

  const currentProds = getStoredLocalProducts();
  const updated = currentProds.filter((p) => String(p.id) !== String(prodId));
  setStoredLocalProducts(updated);

  if (isSupabaseConfigured() && supabaseSuccess) {
    return await fetchProducts();
  }
  return updated;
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
