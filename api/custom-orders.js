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
    const collection = db.collection('custom_orders');

    if (req.method === 'GET') {
      const allRequests = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(allRequests);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newCustomReq = {
        id: `req_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        item_type: body.item_type || 'Custom Crochet Request',
        yarn_color: body.yarn_color || 'Custom Palette',
        custom_text: body.custom_text || '',
        reference_image_url: body.reference_image_url || '',
        contact_email: body.contact_email || '',
        contact_phone: body.contact_phone || '',
        status: body.status || 'Pending Review',
        created_at: new Date().toISOString()
      };

      await collection.insertOne(newCustomReq);
      return res.status(201).json({ success: true, data: newCustomReq });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/custom-orders error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
