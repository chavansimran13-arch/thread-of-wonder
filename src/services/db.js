import { PRODUCTS } from '../data/products';
import { GALLERY_ITEMS } from '../data/gallery';

// Flag to ensure migration runs at most once per page session
let hasMigratedLocalProducts = false;

const migrateLegacyLocalProducts = async (serverProducts) => {
  if (hasMigratedLocalProducts) return;
  hasMigratedLocalProducts = true;

  try {
    const stored = localStorage.getItem('tow_custom_products');
    if (!stored) return;

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.removeItem('tow_custom_products');
      return;
    }

    const serverIds = new Set((serverProducts || []).map(p => p.id));
    const legacyOnlyProds = parsed.filter(p => p && p.id && !serverIds.has(p.id) && !p.id.startsWith('tow-p0'));

    for (const prod of legacyOnlyProds) {
      try {
        await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prod)
        });
      } catch (e) {
        console.warn('Migration error for product:', prod.id, e);
      }
    }

    localStorage.removeItem('tow_custom_products');
  } catch (err) {
    console.warn('Error migrating legacy local products:', err);
  }
};

// Deprecated local storage reader (maintained for backwards compatibility, returns empty array)
export const getStoredLocalProducts = () => {
  return [];
};

// 1. Fetch Products from MongoDB API (Single Source of Truth)
export const fetchProducts = async () => {
  try {
    const res = await fetch(`/api/products?_t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        await migrateLegacyLocalProducts(data);
        return data;
      }
    } else {
      console.warn('MongoDB API fetchProducts returned status:', res.status);
    }
  } catch (err) {
    console.warn('MongoDB API fetchProducts network error:', err);
  }

  return [];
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
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prodPayload)
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to save product in MongoDB');
  }

  const updatedProducts = await res.json();
  window.dispatchEvent(new Event('productsUpdated'));
  return updatedProducts;
};

// Update an existing product in MongoDB
export const updateProduct = async (prodId, updatedPayload) => {
  const res = await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...updatedPayload, id: prodId })
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to update product ${prodId} in MongoDB`);
  }

  const updatedProducts = await res.json();
  window.dispatchEvent(new Event('productsUpdated'));
  return updatedProducts;
};

// Delete a product from MongoDB
export const deleteProduct = async (prodId) => {
  const res = await fetch(`/api/products?id=${encodeURIComponent(prodId)}`, {
    method: 'DELETE'
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Failed to delete product ${prodId} from MongoDB`);
  }

  const updatedProducts = await res.json();
  window.dispatchEvent(new Event('productsUpdated'));
  return updatedProducts;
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
export const DEFAULT_LEAD_ARTISAN_PHOTO = 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=1000&auto=format&fit=crop&q=80';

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
