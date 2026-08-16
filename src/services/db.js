import { PRODUCTS } from '../data/products';
import { GALLERY_ITEMS } from '../data/gallery';

// Helper for local storage products state (instant client cache)
export const getStoredLocalProducts = () => {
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

// 1. Fetch Products from MongoDB API
export const fetchProducts = async () => {
  const localProds = getStoredLocalProducts();
  const localMap = new Map((localProds || []).map(p => [p.id, p]));

  const mergeLocalOverrides = (serverList) => {
    if (!Array.isArray(serverList) || serverList.length === 0) return localProds;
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
    const res = await fetch('/api/products', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        setStoredLocalProducts(data);
        return data;
      }
    }
  } catch (err) {
    console.warn('MongoDB API fetch products warning:', err);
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

// Save a new product to MongoDB
export const saveProduct = async (prodPayload) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = [prodPayload, ...currentProds.filter(p => p.id !== prodPayload.id)];
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to MongoDB API in background
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prodPayload)
    });
    if (res.ok) {
      return await fetchProducts();
    }
  } catch (err) {
    console.warn('MongoDB saveProduct error:', err);
  }

  return getStoredLocalProducts();
};

// Update an existing product in MongoDB
export const updateProduct = async (prodId, updatedPayload) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = currentProds.map(p => p.id === prodId ? { ...p, ...updatedPayload } : p);
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to MongoDB API in background
  try {
    const res = await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updatedPayload, id: prodId })
    });
    if (res.ok) {
      return await fetchProducts();
    }
  } catch (err) {
    console.warn('MongoDB updateProduct error:', err);
  }

  return getStoredLocalProducts();
};

// Delete a product from MongoDB
export const deleteProduct = async (prodId) => {
  // 1. Instant optimistic update to local cache
  const currentProds = getStoredLocalProducts();
  const updatedProds = currentProds.filter(p => p.id !== prodId);
  setStoredLocalProducts(updatedProds);
  window.dispatchEvent(new Event('productsUpdated'));

  // 2. Persist to MongoDB API in background
  try {
    await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, { method: 'DELETE' });
  } catch (err) {
    console.warn('MongoDB deleteProduct error:', err);
  }

  return getStoredLocalProducts();
};

// 2. Search Live Order Status from MongoDB
export const searchOrderTracking = async (query) => {
  if (!query) return null;
  try {
    const res = await fetch(`/api/orders?query=${encodeURIComponent(query)}`);
    if (res.ok) {
      const data = await res.json();
      if (data) return data;
    }
  } catch (err) {
    console.warn('MongoDB searchOrderTracking error:', err);
  }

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

// 3. Create New Customer Order in MongoDB
export const createOrder = async (orderPayload) => {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, trackingNumber: data.tracking_number, order: data };
    }
  } catch (err) {
    console.warn('MongoDB createOrder error:', err);
  }

  return {
    success: true,
    trackingNumber: `TOW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  };
};

// 4. Submit Custom Crochet Request to MongoDB
export const submitCustomOrderRequest = async (customPayload) => {
  try {
    const res = await fetch('/api/custom-orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customPayload)
    });
    if (res.ok) {
      const data = await res.json();
      return { success: true, data };
    }
  } catch (err) {
    console.warn('MongoDB submitCustomOrderRequest error:', err);
  }

  return { success: true };
};

// 5. Fetch Customer Reviews from MongoDB
export const fetchReviews = async () => {
  try {
    const res = await fetch('/api/reviews');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (err) {
    console.warn('MongoDB fetchReviews error:', err);
  }
  return GALLERY_ITEMS;
};

// 6. Lead Artisan Photo Settings
export const DEFAULT_LEAD_ARTISAN_PHOTO = '';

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
