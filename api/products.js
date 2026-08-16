import getDatabase from './lib/mongodb.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const db = await getDatabase();
    const collection = db.collection('products');

    if (req.method === 'GET') {
      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const payload = {
        id: body.id || `tow-p-${Date.now()}`,
        name: body.name || 'Handcrafted Creation',
        category: body.category || 'flower-bouquets',
        categories: body.categories || [body.category || 'flower-bouquets'],
        price: parseFloat(body.price || 0),
        original_price: body.originalPrice ? parseFloat(body.originalPrice) : null,
        badge: body.badge || 'Artisan Choice',
        images: Array.isArray(body.images) ? body.images : [],
        description: body.description || 'Handcrafted with premium milk cotton yarn.',
        in_stock: body.inStock !== false,
        inStock: body.inStock !== false,
        rating: body.rating || 5.0,
        reviewsCount: body.reviewsCount || 1,
        created_at: new Date().toISOString()
      };

      await collection.updateOne({ id: payload.id }, { $set: payload }, { upsert: true });
      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(201).json(products);
    }

    if (req.method === 'PUT') {
      const { id } = req.query;
      const body = req.body || {};
      const targetId = String(id || body.id);

      if (!targetId) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      const updateData = {
        name: body.name,
        category: body.category,
        categories: body.categories || [body.category],
        price: parseFloat(body.price),
        badge: body.badge,
        images: body.images,
        description: body.description,
        in_stock: body.inStock !== false,
        inStock: body.inStock !== false,
        updated_at: new Date().toISOString()
      };

      await collection.updateOne({ id: targetId }, { $set: updateData });
      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      await collection.deleteOne({ id: String(id) });
      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/products MongoDB error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
