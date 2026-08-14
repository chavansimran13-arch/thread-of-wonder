import getDatabase from './lib/mongodb.js';

const INITIAL_REVIEWS = [
  {
    id: 'rev-01',
    author: 'Aria Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    date: '2 days ago',
    comment: 'The Eternal Pastel Tulip Bouquet arrived packaged so lovingly! The yarn quality is top-tier milk cotton and it brings so much joy to my desk.',
    productName: 'Eternal Pastel Tulip & Daisy Bouquet',
    verified: true
  },
  {
    id: 'rev-02',
    author: 'Rohan Mehta',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    date: '1 week ago',
    comment: 'Ordered the Sleepy Bear Plushie for my girlfriend and she absolutely adores it. Softest crochet plushie ever!',
    productName: 'Sleepy Bear Amigurumi Plushie',
    verified: true
  },
  {
    id: 'rev-03',
    author: 'Ananya Verma',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    rating: 5,
    date: '2 weeks ago',
    comment: 'The Sprout Leaf Bookmark is such a cute & creative touch. Makes reading my books even more aesthetic ♡',
    productName: 'Sprout Leaf Plant Bookmark',
    verified: true
  }
];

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
    const collection = db.collection('reviews');

    const count = await collection.countDocuments();
    if (count === 0) {
      await collection.insertMany(INITIAL_REVIEWS);
    }

    if (req.method === 'GET') {
      const reviews = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(reviews);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newReview = {
        id: `rev_${Date.now()}`,
        author: body.author || 'Artisan Lover',
        avatar: body.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
        rating: parseInt(body.rating || 5),
        date: 'Just now',
        comment: body.comment || 'Lovely handcrafted item!',
        productName: body.productName || 'Artisan Creation',
        verified: true,
        created_at: new Date().toISOString()
      };

      await collection.insertOne(newReview);
      const allReviews = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(201).json(allReviews);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/reviews error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
