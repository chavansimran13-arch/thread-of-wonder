import getDatabase from './lib/mongodb.js';

const INITIAL_PRODUCTS = [
  {
    id: 'tow-p01',
    name: 'Eternal Pastel Tulip & Daisy Bouquet',
    category: 'flower-bouquets',
    categories: ['flower-bouquets'],
    price: 1899,
    originalPrice: 2299,
    badge: 'Artisan Choice',
    images: ['https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80'],
    description: 'Handcrafted with premium milk cotton yarn, this dreamy bouquet features 5 vibrant pink tulips, 3 sun-kissed daisies, and delicate baby breath sprigs wrapped in pastel kraft paper.',
    details: ['100% Milk Cotton Yarn', 'Everlasting flowers - no watering needed', 'Height: 35cm, Width: 25cm', 'Includes gift tag & luxury ribbon'],
    inStock: true,
    rating: 5.0,
    reviewsCount: 28,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p02',
    name: 'Blossom Daisy Hair Clip Set (Pair)',
    category: 'hair-accessories',
    categories: ['hair-accessories'],
    price: 499,
    originalPrice: 650,
    badge: 'Trending',
    images: ['https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80'],
    description: 'Adorn your hair with these adorable handcrafted daisy hair clips. Made with soft yarn and non-snag alligator clips suitable for all hair types.',
    details: ['Set of 2 Clips', 'Dimensions: 5cm x 5cm each', 'Rust-resistant metal clips'],
    inStock: true,
    rating: 4.9,
    reviewsCount: 19,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p03',
    name: 'Sleepy Bear Amigurumi Plushie',
    category: 'mini-plushies',
    categories: ['mini-plushies'],
    price: 1299,
    originalPrice: 1599,
    badge: 'Most Loved',
    images: ['https://images.unsplash.com/photo-1558060370-d644479be6f7?auto=format&fit=crop&w=800&q=80'],
    description: 'Meet Barnaby the Sleepy Bear! Stitched with ultra-soft chenille yarn and hypoallergenic fiberfill. Perfect desk companion or nursery gift.',
    details: ['Material: Velvet Chenille Yarn', 'Safety safety-lock eyes', 'Height: 18cm'],
    inStock: true,
    rating: 5.0,
    reviewsCount: 42,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p04',
    name: 'Single Giant Pink Velvet Rose',
    category: 'flowers',
    categories: ['flowers'],
    price: 699,
    originalPrice: 850,
    badge: 'New Arrival',
    images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'],
    description: 'A timeless symbol of love. Hand-crocheted petal by petal with rich rose yarn on a flexible stem.',
    details: ['Stem length: 30cm', 'Bendable wire core'],
    inStock: true,
    rating: 4.8,
    reviewsCount: 14,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p05',
    name: 'Strawberry Charm Bag Companion',
    category: 'charms',
    categories: ['charms'],
    price: 549,
    originalPrice: 699,
    badge: 'Cute',
    images: ['https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=800&q=80'],
    description: 'Add sweet whimsy to your handbag or tote with this juicy crocheted strawberry charm complete with leaf topper.',
    details: ['Gold-plated key ring attached', 'Soft cotton stuffing'],
    inStock: true,
    rating: 4.9,
    reviewsCount: 31,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p06',
    name: 'Sprout Leaf Plant Bookmark',
    category: 'bookmarks',
    categories: ['bookmarks'],
    price: 399,
    originalPrice: 499,
    badge: 'Book Lover Choice',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80'],
    description: 'Let your stories sprout! A delicate double-leaf sprout bookmark that tucks seamlessly between pages.',
    details: ['Length: 20cm', 'Ultra-thin cotton thread'],
    inStock: true,
    rating: 5.0,
    reviewsCount: 56,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p07',
    name: 'Whimsical Bunny Keychain',
    category: 'keychains',
    categories: ['keychains'],
    price: 499,
    originalPrice: 599,
    badge: 'Adorable',
    images: ['https://images.unsplash.com/photo-1535295972055-1c762f4483e5?auto=format&fit=crop&w=800&q=80'],
    description: 'A cute little bunny head keychain with blush cheeks and floppy ears.',
    details: ['Durable swivel clasp', 'Hand-embroidered face features'],
    inStock: true,
    rating: 4.8,
    reviewsCount: 23,
    createdAt: new Date().toISOString()
  },
  {
    id: 'tow-p08',
    name: 'Deluxe Handmade With Love Gift Box',
    category: 'gift-boxes',
    categories: ['gift-boxes'],
    price: 2899,
    originalPrice: 3499,
    badge: 'Luxury Gift Set',
    images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80'],
    description: 'The ultimate luxury gift hamper! Includes 1 Mini Bouquet, 1 Sleepy Bear Plushie, 1 Strawberry Bag Charm, and a handwritten calligraphic card in a keepsake box.',
    details: ['Includes 4 artisan items', 'Custom gift note option', 'Gift wrap included'],
    inStock: true,
    rating: 5.0,
    reviewsCount: 37,
    createdAt: new Date().toISOString()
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
    const collection = db.collection('products');

    // Ensure seed products exist if database is empty
    const count = await collection.countDocuments();
    if (count === 0) {
      await collection.insertMany(INITIAL_PRODUCTS);
    }

    if (req.method === 'GET') {
      const products = await collection.find({}).sort({ createdAt: -1 }).toArray();
      return res.status(200).json(products);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newDoc = {
        id: body.id || `tow-p-${Date.now()}`,
        name: body.name || 'Handcrafted Creation',
        category: body.category || 'flower-bouquets',
        categories: body.categories || [body.category || 'flower-bouquets'],
        price: parseFloat(body.price || 0),
        originalPrice: body.originalPrice ? parseFloat(body.originalPrice) : null,
        badge: body.badge || 'Artisan Pick',
        images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ['https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=800'],
        description: body.description || '',
        inStock: body.inStock !== false,
        rating: body.rating || 5.0,
        reviewsCount: body.reviewsCount || 1,
        createdAt: new Date().toISOString()
      };

      await collection.insertOne(newDoc);
      const allProducts = await collection.find({}).sort({ createdAt: -1 }).toArray();
      return res.status(201).json(allProducts);
    }

    if (req.method === 'PUT') {
      const { id } = req.query;
      const body = req.body || {};
      const targetId = id || body.id;

      if (!targetId) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      const updateFields = {
        name: body.name,
        category: body.category,
        categories: body.categories || [body.category],
        price: parseFloat(body.price),
        originalPrice: body.originalPrice ? parseFloat(body.originalPrice) : null,
        badge: body.badge,
        images: body.images,
        description: body.description,
        inStock: body.inStock !== false,
        updatedAt: new Date().toISOString()
      };

      await collection.updateOne({ id: targetId }, { $set: updateFields }, { upsert: true });
      const allProducts = await collection.find({}).sort({ createdAt: -1 }).toArray();
      return res.status(200).json(allProducts);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      await collection.deleteOne({ id: String(id) });
      const allProducts = await collection.find({}).sort({ createdAt: -1 }).toArray();
      return res.status(200).json(allProducts);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/products error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}
