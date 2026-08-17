import getDatabase from '../lib/mongodb.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const db = await getDatabase();
    const collection = db.collection('products');
    const count = await collection.countDocuments();
    const products = await collection.find({}, { projection: { id: 1, name: 1, price: 1, updated_at: 1, created_at: 1 } }).sort({ created_at: -1 }).toArray();

    const sampleProductIds = products.map(p => ({ id: p.id || p._id, name: p.name, price: p.price, updated_at: p.updated_at }));

    const diagnostic = {
      timestamp: new Date().toISOString(),
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
      database: db.databaseName,
      collection: collection.collectionName,
      productCount: count,
      sampleProducts: sampleProductIds,
      mongoDbUriConfigured: Boolean(process.env.MONGODB_URI),
      serverRegion: process.env.VERCEL_REGION || 'local'
    };

    console.log('[DEBUG ENDPOINT DIAGNOSTIC]:', diagnostic);

    return res.status(200).json(diagnostic);
  } catch (err) {
    console.error('[DEBUG ENDPOINT ERROR]:', err);
    return res.status(500).json({ error: 'Failed to fetch debug diagnostic', details: err.message });
  }
}
