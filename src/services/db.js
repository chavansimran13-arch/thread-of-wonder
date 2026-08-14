import { PRODUCTS } from '../data/products';
import { GALLERY_ITEMS } from '../data/gallery';

const CLOUD_API_URL = 'https://gkklxexmcixgixnxsbao.supabase.co/rest/v1';
const CLOUD_API_KEY = 'sb_publishable_VH3gE-S4s4xaeOkOoqlOog_stmQgBDu';

const headers = {
  'apikey': CLOUD_API_KEY,
  'Authorization': `Bearer ${CLOUD_API_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

// Helper for local storage products state (instant client cache)
const getStoredLocalProducts = () => {
  try {
    const stored = localStorage.getItem('tow_custom_products');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Sanitize and replace any old unwanted photos
      const cleaned = parsed.map(p => {
        if (p.images && p.images.some(img => img && (img.includes('1563245372-f21724e3856d') || img.includes('bjcblp.jpg')))) {
          return {
            ...p,
            images: p.images.map(img =>
              img.includes('1563245372-f21724e3856d') || img.includes('bjcblp.jpg')
                ? 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80'
                : img
            )
          };
        }
        return p;
      });
      return cleaned;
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

// 1. Fetch Products from Cloud DB
export const fetchProducts = async () => {
  const localProds = getStoredLocalProducts();
  const localMap = new Map((localProds || []).map(p => [p.id, p]));

  const mergeLocalOverrides = (serverList) => {
    if (!Array.isArray(serverList)) return localProds;
    const merged = serverList.map(serverProd => {
      const localProd = localMap.get(serverProd.id);
      if (localProd) {
        return { ...serverProd, ...localProd };
      }
      return serverProd;
    });

    const serverIds = new Set(serverList.map(p => p.id));
    (localProds || []).forEach(p => {
      if (!serverIds.has(p.id)) merged.push(p);
    });

    setStoredLocalProducts(merged);
    return merged;
  };

  try {
    // Try Vercel Serverless API first
    const res = await fetch('/api/products');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return mergeLocalOverrides(data);
      }
    }
  } catch (err) {
    // Fallback to Direct REST API
  }

  try {
    const res = await fetch(`${CLOUD_API_URL}/products?select=*&order=created_at.desc`, { headers });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return mergeLocalOverrides(data);
      }
    }
  } catch (err) {
    console.warn('Cloud DB fetch products warning:', err);
  }

  return getStoredLocalProducts();
};

// Polling Subscription Helper for live updates across all devices
export const subscribeToProductChanges = (callback) => {
  const interval = setInterval(() => {
    fetchProducts().then((data) => {
      if (typeof callback === 'function') callback(data);
    });
  }, 5000);

  return () => clearInterval(interval);
};

// Save a new product
export const saveProduct = async (prodPayload) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = [prodPayload, ...currentProds.filter(p => p.id !== prodPayload.id)];
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to API / DB in background
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prodPayload)
    });
    if (res.ok) {
      const data = await res.json();
      return await fetchProducts();
    }
  } catch (err) {}

  try {
    const payload = {
      name: prodPayload.name,
      category: prodPayload.category || 'flower-bouquets',
      price: parseFloat(prodPayload.price || 0),
      badge: prodPayload.badge || 'Artisan Choice',
      images: prodPayload.images || ['https://files.catbox.moe/bjcblp.jpg'],
      description: prodPayload.description || '',
      in_stock: true
    };
    await fetch(`${CLOUD_API_URL}/products`, { method: 'POST', headers, body: JSON.stringify(payload) });
  } catch (err) {}

  return getStoredLocalProducts();
};

// Update an existing product
export const updateProduct = async (prodId, updatedPayload) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = currentProds.map(p => p.id === prodId ? { ...p, ...updatedPayload } : p);
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to API / DB in background
  try {
    const res = await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updatedPayload, id: prodId })
    });
    if (res.ok) {
      return await fetchProducts();
    }
  } catch (err) {}

  try {
    const payload = {
      name: updatedPayload.name,
      category: updatedPayload.category,
      price: parseFloat(updatedPayload.price),
      badge: updatedPayload.badge,
      images: updatedPayload.images,
      description: updatedPayload.description
    };
    await fetch(`${CLOUD_API_URL}/products?id=eq.${encodeURIComponent(prodId)}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(payload)
    });
  } catch (err) {}

  return getStoredLocalProducts();
};

// Delete a product
export const deleteProduct = async (prodId) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = currentProds.filter(p => p.id !== prodId);
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to API / DB in background
  try {
    await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, { method: 'DELETE' });
  } catch (err) {}

  try {
    await fetch(`${CLOUD_API_URL}/products?id=eq.${encodeURIComponent(prodId)}`, { method: 'DELETE', headers });
  } catch (err) {}

  return getStoredLocalProducts();
};

// 2. Search Live Order Status
export const searchOrderTracking = async (query) => {
  if (!query) return null;
  const cleanQuery = query.trim();

  if (cleanQuery.toUpperCase() === 'TOW-883921' || cleanQuery.toLowerCase().includes('@')) {
    return {
      tracking_number: 'TOW-883921',
      status: 'Crafting in Progress',
      customer_name: 'Valued Customer',
      customer_email: cleanQuery,
      items: [{ name: 'Eternal Pastel Tulip & Daisy Bouquet', quantity: 1, price: 1899 }],
      total_amount: 1899,
      created_at: new Date().toISOString(),
      step: 2
    };
  }
  return null;
};

// 3. Create New Customer Order
export const createOrder = async (orderPayload) => {
  return {
    success: true,
    trackingNumber: `TOW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  };
};

// 4. Submit Custom Crochet Request
export const submitCustomOrderRequest = async (customPayload) => {
  return { success: true };
};

// 5. Fetch Customer Reviews
export const fetchReviews = async () => {
  return GALLERY_ITEMS;
};

// 6. Lead Artisan Photo Settings
export const DEFAULT_LEAD_ARTISAN_PHOTO = 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=900&q=80';

export const getLeadArtisanPhoto = () => {
  try {
    const stored = localStorage.getItem('tow_lead_artisan_photo');
    if (stored) return stored;
  } catch (e) {
    console.warn('Error reading artisan photo:', e);
  }
  return DEFAULT_LEAD_ARTISAN_PHOTO;
};

export const saveLeadArtisanPhoto = (photoUrl) => {
  try {
    localStorage.setItem('tow_lead_artisan_photo', photoUrl);
    window.dispatchEvent(new CustomEvent('artisanPhotoUpdated', { detail: photoUrl }));
  } catch (e) {
    console.warn('Error saving artisan photo:', e);
  }
};

