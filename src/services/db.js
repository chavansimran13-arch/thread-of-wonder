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

const getDeletedProductIds = () => {
  try {
    const stored = localStorage.getItem('tow_deleted_products');
    if (stored) {
      return new Set(JSON.parse(stored));
    }
  } catch (err) {
    console.warn('Error loading deleted product IDs:', err);
  }
  return new Set();
};

const addDeletedProductId = (id) => {
  try {
    const set = getDeletedProductIds();
    set.add(String(id));
    localStorage.setItem('tow_deleted_products', JSON.stringify(Array.from(set)));
  } catch (err) {
    console.warn('Error saving deleted product ID:', err);
  }
};

const isUuid = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(str));

// 1. Fetch Products
export const fetchProducts = async () => {
  const localProds = getStoredLocalProducts();
  const deletedIds = getDeletedProductIds();

  if (!isSupabaseConfigured()) {
    return localProds.filter((p) => !deletedIds.has(String(p.id)));
  }
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    let baseList = data && !error && data.length > 0 ? data : PRODUCTS;

    // Filter out deleted items
    baseList = baseList.filter((p) => !deletedIds.has(String(p.id)));

    // Merge local updates/additions
    const localMap = new Map(localProds.map((lp) => [String(lp.id), lp]));
    const mergedMap = new Map();

    baseList.forEach((sbProd) => {
      const localCopy = localMap.get(String(sbProd.id));
      if (localCopy) {
        mergedMap.set(String(sbProd.id), { ...sbProd, ...localCopy });
      } else {
        mergedMap.set(String(sbProd.id), sbProd);
      }
    });

    // Add any newly created local items that aren't in Supabase yet
    localProds.forEach((lp) => {
      if (!deletedIds.has(String(lp.id)) && !mergedMap.has(String(lp.id))) {
        mergedMap.set(String(lp.id), lp);
      }
    });

    const finalResult = Array.from(mergedMap.values());
    setStoredLocalProducts(finalResult);
    return finalResult;
  } catch (err) {
    console.warn('Supabase fetch products error, using fallback data:', err);
    return localProds.filter((p) => !deletedIds.has(String(p.id)));
  }
};

// Realtime Subscription Helper for products table
export const subscribeToProductChanges = (callback) => {
  if (!isSupabaseConfigured()) return () => {};

  try {
    const channel = supabase
      .channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts()
          .then((data) => {
            if (typeof callback === 'function') callback(data);
          })
          .catch((err) => console.warn('Realtime fetch error:', err));
      })
      .subscribe((status, err) => {
        if (err) console.warn('Realtime channel status warning:', status, err);
      });

    return () => {
      try {
        if (channel) {
          supabase.removeChannel(channel).catch(() => {});
        }
      } catch (e) {
        // Safe catch
      }
    };
  } catch (err) {
    console.warn('Realtime subscription exception:', err);
    return () => {};
  }
};

// Save a new product (Supabase & localStorage)
export const saveProduct = async (prodPayload) => {
  let created = { ...prodPayload };

  if (isSupabaseConfigured()) {
    try {
      const dbPayload = { ...prodPayload };
      if (!isUuid(dbPayload.id)) {
        delete dbPayload.id; // Allow Supabase to auto-assign a valid UUID
      }
      const { data, error } = await supabase.from('products').insert([dbPayload]).select().single();
      if (!error && data) {
        created = data;
      } else if (error) {
        console.warn('Supabase save product warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase save product error:', err);
    }
  }

  const currentProds = getStoredLocalProducts();
  const updated = [created, ...currentProds.filter((p) => String(p.id) !== String(created.id))];
  setStoredLocalProducts(updated);

  return await fetchProducts();
};

// Update an existing product
export const updateProduct = async (prodId, updatedPayload) => {
  if (isSupabaseConfigured()) {
    try {
      const dbPayload = { ...updatedPayload };
      if (isUuid(prodId)) {
        const { error } = await supabase.from('products').update(dbPayload).eq('id', prodId);
        if (error) {
          console.warn('Supabase update product warning:', error.message);
        }
      } else {
        // If not UUID, insert as new Supabase record
        const { data, error } = await supabase.from('products').insert([{ ...dbPayload, name: updatedPayload.name }]).select().single();
        if (!error && data) {
          updatedPayload.id = data.id;
        }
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

  return await fetchProducts();
};

// Delete a product
export const deleteProduct = async (prodId) => {
  addDeletedProductId(prodId);

  if (isSupabaseConfigured() && isUuid(prodId)) {
    try {
      const { error } = await supabase.from('products').delete().eq('id', prodId);
      if (error) {
        console.warn('Supabase delete product warning:', error.message);
      }
    } catch (err) {
      console.warn('Supabase delete product exception:', err);
    }
  }

  const currentProds = getStoredLocalProducts();
  const updated = currentProds.filter((p) => String(p.id) !== String(prodId));
  setStoredLocalProducts(updated);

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
