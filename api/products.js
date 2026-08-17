import getDatabase from './lib/mongodb.js';

const INITIAL_PRODUCTS = [
  {
    id: 'tow-p01',
    name: 'Eternal Pastel Tulip & Daisy Bouquet',
    category: 'flower-bouquets',
    categories: ['flower-bouquets'],
    price: 1899,
    original_price: 2299,
    originalPrice: 2299,
    rating: 5.0,
    reviewsCount: 48,
    isBestSeller: true,
    isNew: true,
    badge: 'Artisan Choice',
    images: [
      'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1567684014761-b65e2e59b9eb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Handcrafted with premium milk cotton yarn, this dreamy bouquet features 5 vibrant pink tulips, 3 sun-kissed daisies, and delicate baby breath sprigs wrapped in pastel kraft paper.',
    materials: ['100% Milk Cotton Yarn', 'Floral Wire Stems', 'Pastel Satin Ribbon'],
    careInstructions: 'Keep dry. Dust off lightly with a soft brush or hair dryer on cool mode. Do not submerge in water.',
    colors: ['Dusty Pink', 'Cream White', 'Soft Peach', 'Lavender'],
    in_stock: true,
    inStock: true,
    dimensions: '38cm Height x 25cm Width',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p02',
    name: 'Blossom Daisy Hair Clip Set (Pair)',
    category: 'hair-accessories',
    categories: ['hair-accessories'],
    price: 499,
    original_price: 650,
    originalPrice: 650,
    rating: 4.9,
    reviewsCount: 32,
    isBestSeller: true,
    isNew: false,
    badge: 'Trending',
    images: [
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Adorn your hair with these adorable handcrafted daisy hair clips. Made with soft yarn and non-snag alligator clips suitable for all hair types.',
    materials: ['Soft Cotton Yarn', 'Stainless Alligator Clip', 'Felt Backing'],
    careInstructions: 'Spot clean with a damp cloth if necessary.',
    colors: ['Sunshine Yellow & Cream', 'Rose Pink & Butter', 'Lavender & White'],
    in_stock: true,
    inStock: true,
    dimensions: '5cm Diameter per clip',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p03',
    name: 'Sleepy Bear Amigurumi Plushie',
    category: 'mini-plushies',
    categories: ['mini-plushies'],
    price: 1299,
    original_price: 1599,
    originalPrice: 1599,
    rating: 5.0,
    reviewsCount: 64,
    isBestSeller: true,
    isNew: true,
    badge: 'Most Loved',
    images: [
      'https://images.unsplash.com/photo-1558060370-d644479be6f7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1566438480900-0609be27a4be?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Meet Barnaby the Sleepy Bear! Stitched with ultra-soft chenille yarn and hypoallergenic fiberfill. Perfect desk companion or nursery keepsake.',
    materials: ['Super-soft Chenille Yarn', 'Hypoallergenic Polyester Fiberfill', 'Safety Eyes'],
    careInstructions: 'Gentle spot washing. Air dry in shade.',
    colors: ['Warm Honey', 'Soft Caramel', 'Powder Pink'],
    in_stock: true,
    inStock: true,
    dimensions: '18cm Tall',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p04',
    name: 'Single Giant Pink Velvet Rose',
    category: 'flowers',
    categories: ['flowers'],
    price: 699,
    original_price: 850,
    originalPrice: 850,
    rating: 4.8,
    reviewsCount: 29,
    isBestSeller: false,
    isNew: true,
    badge: 'New Arrival',
    images: [
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'A timeless symbol of love. Hand-crocheted petal by petal with rich rose yarn on a flexible stem.',
    materials: ['Comb Cotton Yarn', 'Flexible Iron Wire Stem'],
    careInstructions: 'Avoid direct sunlight for prolonged periods.',
    colors: ['Dark Rose Pink (#D66A8A)', 'Crimson Red', 'Blossom Pink'],
    in_stock: true,
    inStock: true,
    dimensions: '32cm Length',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p05',
    name: 'Strawberry Charm Bag Companion',
    category: 'charms',
    categories: ['charms'],
    price: 549,
    original_price: 699,
    originalPrice: 699,
    rating: 4.9,
    reviewsCount: 51,
    isBestSeller: true,
    isNew: false,
    badge: 'Cute',
    images: [
      'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1587393855524-087f83d95bc9?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Add sweet whimsy to your handbag or tote with this juicy crocheted strawberry charm complete with leaf topper.',
    materials: ['Cotton Thread', 'Gold Plated Keyring & Clip'],
    careInstructions: 'Wipe metal clip with dry cloth.',
    colors: ['Berry Red', 'Pastel Pink', 'Matcha Green Leaf'],
    in_stock: true,
    inStock: true,
    dimensions: '6cm x 4cm',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p06',
    name: 'Sprout Leaf Plant Bookmark',
    category: 'bookmarks',
    categories: ['bookmarks'],
    price: 399,
    original_price: 499,
    originalPrice: 499,
    rating: 5.0,
    reviewsCount: 42,
    isBestSeller: true,
    isNew: false,
    badge: 'Book Lover Choice',
    images: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'Let your stories sprout! A delicate double-leaf sprout bookmark that tucks seamlessly between pages.',
    materials: ['Mercerized Cotton Thread'],
    careInstructions: 'Iron flat on low heat if needed.',
    colors: ['Matcha Green', 'Sage Green', 'Spring Yellow Green'],
    in_stock: true,
    inStock: true,
    dimensions: '22cm Total Length',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p07',
    name: 'Whimsical Bunny Keychain',
    category: 'keychains',
    categories: ['keychains'],
    price: 499,
    original_price: 599,
    originalPrice: 599,
    rating: 4.8,
    reviewsCount: 19,
    isBestSeller: false,
    isNew: true,
    badge: 'Adorable',
    images: [
      'https://images.unsplash.com/photo-1535295972055-1c762f4483e5?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'A cute little bunny head keychain with blush cheeks and floppy ears.',
    materials: ['Milk Cotton Yarn', 'Gold Keyring'],
    careInstructions: 'Spot clean.',
    colors: ['Cream White', 'Soft Pink', 'Warm Beige'],
    in_stock: true,
    inStock: true,
    dimensions: '7cm Height',
    created_at: new Date().toISOString()
  },
  {
    id: 'tow-p08',
    name: 'Deluxe "Handmade With Love" Gift Box',
    category: 'gift-boxes',
    categories: ['gift-boxes'],
    price: 2899,
    original_price: 3499,
    originalPrice: 3499,
    rating: 5.0,
    reviewsCount: 38,
    isBestSeller: true,
    isNew: true,
    badge: 'Luxury Gift Set',
    images: [
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'The ultimate luxury gift hamper! Includes 1 Mini Bouquet, 1 Sleepy Bear Plushie, 1 Strawberry Bag Charm, and a handwritten calligraphic card in a keepsake box.',
    materials: ['Premium Milk Cotton Items', 'Luxury Kraft Box', 'Satin Ribbon'],
    careInstructions: 'Unbox gently and fluff floral petals.',
    colors: ['Rose Gold & Cream Theme'],
    in_stock: true,
    inStock: true,
    dimensions: '28cm x 28cm Box',
    created_at: new Date().toISOString()
  }
];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    const db = await getDatabase();
    const collection = db.collection('products');

    const count = await collection.countDocuments();
    const env = process.env.VERCEL_ENV || process.env.NODE_ENV || 'development';

    res.setHeader('X-DB-Name', db.databaseName);
    res.setHeader('X-Doc-Count', String(count));
    res.setHeader('X-Server-Env', env);
    res.setHeader('X-Server-Time', new Date().toISOString());

    console.log(`[API /api/products] Method: ${req.method} | DB: ${db.databaseName} | Coll: ${collection.collectionName} | Count: ${count} | Env: ${env}`);

    // Auto-seed initial products if MongoDB collection is empty
    if (count === 0) {
      console.log('[API /api/products] Collection is empty. Auto-seeding initial products...');
      await collection.insertMany(INITIAL_PRODUCTS);
    }

    if (req.method === 'GET') {
      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const newId = body.id || `tow-p-${Date.now()}`;
      const payload = {
        id: newId,
        name: body.name || 'Handcrafted Creation',
        category: body.category || 'flower-bouquets',
        categories: body.categories || [body.category || 'flower-bouquets'],
        price: parseFloat(body.price || 0),
        original_price: body.originalPrice ? parseFloat(body.originalPrice) : (body.original_price ? parseFloat(body.original_price) : null),
        originalPrice: body.originalPrice ? parseFloat(body.originalPrice) : (body.original_price ? parseFloat(body.original_price) : null),
        badge: body.badge || 'Artisan Choice',
        images: Array.isArray(body.images) ? body.images : [],
        description: body.description || 'Handcrafted with premium milk cotton yarn.',
        in_stock: body.inStock !== false,
        inStock: body.inStock !== false,
        rating: body.rating || 5.0,
        reviewsCount: body.reviewsCount || 1,
        created_at: body.created_at || new Date().toISOString()
      };

      const writeResult = await collection.updateOne({ id: payload.id }, { $set: payload }, { upsert: true });
      console.log(`[API POST] Inserted/Upserted targetId=${payload.id} | matchedCount=${writeResult.matchedCount} | modifiedCount=${writeResult.modifiedCount} | upsertedId=${writeResult.upsertedId}`);

      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(201).json(products);
    }

    if (req.method === 'PUT') {
      const { id } = req.query;
      const body = req.body || {};
      const targetId = String(id || body.id || '');

      if (!targetId) {
        return res.status(400).json({ error: 'Product ID is required for update' });
      }

      const existing = await collection.findOne({ id: targetId });
      if (!existing) {
        console.warn(`[API PUT] Product with ID '${targetId}' NOT FOUND in DB ${db.databaseName}`);
        return res.status(404).json({ error: `Product with ID '${targetId}' not found in MongoDB` });
      }

      const updateData = {
        name: body.name !== undefined ? body.name : existing.name,
        category: body.category !== undefined ? body.category : existing.category,
        categories: body.categories || (body.category ? [body.category] : existing.categories),
        price: body.price !== undefined ? parseFloat(body.price) : existing.price,
        original_price: body.originalPrice !== undefined ? parseFloat(body.originalPrice) : (body.original_price !== undefined ? parseFloat(body.original_price) : existing.original_price),
        originalPrice: body.originalPrice !== undefined ? parseFloat(body.originalPrice) : (body.original_price !== undefined ? parseFloat(body.original_price) : existing.originalPrice),
        badge: body.badge !== undefined ? body.badge : existing.badge,
        images: body.images !== undefined ? body.images : existing.images,
        description: body.description !== undefined ? body.description : existing.description,
        in_stock: body.inStock !== undefined ? body.inStock !== false : existing.in_stock,
        inStock: body.inStock !== undefined ? body.inStock !== false : existing.inStock,
        updated_at: new Date().toISOString()
      };

      const updateResult = await collection.updateOne({ id: targetId }, { $set: updateData });
      console.log(`[API PUT] Updated targetId=${targetId} | matchedCount=${updateResult.matchedCount} | modifiedCount=${updateResult.modifiedCount}`);

      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;
      if (!id) {
        return res.status(400).json({ error: 'Product ID required' });
      }

      const targetId = String(id);
      const existing = await collection.findOne({ id: targetId });
      if (!existing) {
        console.warn(`[API DELETE] Product with ID '${targetId}' NOT FOUND in DB ${db.databaseName}`);
        return res.status(404).json({ error: `Product with ID '${targetId}' not found in MongoDB` });
      }

      const deleteResult = await collection.deleteOne({ id: targetId });
      console.log(`[API DELETE] Deleted targetId=${targetId} | deletedCount=${deleteResult.deletedCount}`);

      const products = await collection.find({}).sort({ created_at: -1 }).toArray();
      return res.status(200).json(products);
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/products MongoDB error:', err);
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }
}

