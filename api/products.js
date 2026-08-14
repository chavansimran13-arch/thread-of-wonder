const SUPABASE_URL = 'https://gkklxexmcixgixnxsbao.supabase.co';
const SUPABASE_KEY = 'sb_publishable_VH3gE-S4s4xaeOkOoqlOog_stmQgBDu';

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    if (req.method === 'GET') {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`, { headers });
      const data = await response.json();
      return res.status(200).json(Array.isArray(data) ? data : []);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const payload = {
        name: body.name || 'Handcrafted Creation',
        category: body.category || 'flower-bouquets',
        price: parseFloat(body.price || 0),
        original_price: body.originalPrice ? parseFloat(body.originalPrice) : null,
        badge: body.badge || 'Artisan Choice',
        images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ['https://files.catbox.moe/bjcblp.jpg'],
        description: body.description || 'Handcrafted with premium milk cotton yarn.',
        in_stock: body.inStock !== false,
        rating: body.rating || 5.0
      };

      const response = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.status(201).json(Array.isArray(data) ? data : [data]);
    }

    if (req.method === 'PUT') {
      const { id } = req.query;
      const body = req.body || {};
      const targetId = id || body.id;

      if (!targetId) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      const payload = {
        name: body.name,
        category: body.category,
        price: parseFloat(body.price),
        original_price: body.originalPrice ? parseFloat(body.originalPrice) : null,
        badge: body.badge,
        images: body.images,
        description: body.description,
        in_stock: body.inStock !== false
      };

      const response = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${encodeURIComponent(targetId)}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      return res.status(200).json(Array.isArray(data) ? data : [data]);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers
      });

      const response = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`, { headers });
      const data = await response.json();
      return res.status(200).json(Array.isArray(data) ? data : []);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/products error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
