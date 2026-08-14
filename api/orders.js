import getDatabase from './lib/mongodb.js';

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
    const db = await getDatabase();
    const collection = db.collection('orders');

    if (req.method === 'GET') {
      const { query } = req.query;
      if (query) {
        const clean = String(query).trim();
        const order = await collection.findOne({
          $or: [
            { tracking_number: { $regex: clean, $options: 'i' } },
            { customer_email: { $regex: clean, $options: 'i' } },
            { id: clean }
          ]
        });
        return res.status(200).json(order || null);
      }
      const allOrders = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(allOrders);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newOrder = {
        id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        customer_name: body.customer_name || 'Valued Customer',
        customer_email: body.customer_email || '',
        customer_phone: body.customer_phone || '',
        shipping_address: body.shipping_address || {},
        items: body.items || [],
        total_amount: parseFloat(body.total_amount || 0),
        status: body.status || 'Processing',
        tracking_number: `TOW-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        created_at: new Date().toISOString()
      };

      await collection.insertOne(newOrder);
      return res.status(201).json(newOrder);
    }

    if (req.method === 'PUT') {
      const { id } = req.query;
      const { status } = req.body || {};
      if (!id) {
        return res.status(400).json({ error: 'Order ID required' });
      }

      await collection.updateOne({ id: String(id) }, { $set: { status: status || 'Processing', updated_at: new Date().toISOString() } });
      const allOrders = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(allOrders);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/orders error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
