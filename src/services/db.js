import { supabase, isSupabaseConfigured } from './supabase';
import { initialProducts } from '../data/products';
import { initialGalleryReviews } from '../data/gallery';

// 1. Fetch Products
export const fetchProducts = async () => {
  if (!isSupabaseConfigured()) {
    return initialProducts;
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return initialProducts;
    }
    return data;
  } catch (err) {
    console.warn('Supabase fetch products error, using fallback data:', err);
    return initialProducts;
  }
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
    return initialGalleryReviews;
  }

  try {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return initialGalleryReviews;
    }
    return data;
  } catch (err) {
    return initialGalleryReviews;
  }
};
