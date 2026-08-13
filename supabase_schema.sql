-- =======================================================
-- THREAD OF WONDER - SUPABASE DATABASE SCHEMA SETUP
-- Copy and paste this script into Supabase SQL Editor
-- =======================================================

-- 1. Create Products Table
CREATE TABLE IF NOT EXISTS public.products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  original_price NUMERIC(10, 2),
  badge TEXT,
  images TEXT[] NOT NULL,
  description TEXT NOT NULL,
  details TEXT[],
  in_stock BOOLEAN DEFAULT true,
  rating NUMERIC(3, 2) DEFAULT 5.0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Allow public insert products" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update products" ON public.products FOR UPDATE USING (true);
CREATE POLICY "Allow public delete products" ON public.products FOR DELETE USING (true);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  items JSONB NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  status TEXT DEFAULT 'Processing',
  tracking_number TEXT UNIQUE DEFAULT ('TOW-' || UPPER(SUBSTRING(gen_random_uuid()::text FROM 1 FOR 8))),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public insert order" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public search order by tracking number" ON public.orders FOR SELECT USING (true);

-- 3. Create Custom Orders Table
CREATE TABLE IF NOT EXISTS public.custom_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  item_type TEXT NOT NULL,
  yarn_color TEXT NOT NULL,
  custom_text TEXT,
  reference_image_url TEXT,
  notes TEXT,
  customer_email TEXT NOT NULL,
  status TEXT DEFAULT 'Pending Quote',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public insert custom order" ON public.custom_orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow user read own custom order" ON public.custom_orders FOR SELECT USING (true);

-- 4. Create Customer Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_name TEXT NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  photo_url TEXT,
  product_name TEXT,
  verified_purchase BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Public insert reviews" ON public.reviews FOR INSERT WITH CHECK (true);

-- 5. Create Storage Buckets and Public Policies (Run in SQL Editor if bucket upload returns 403)
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('custom-order-images', 'custom-order-images', true) ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Read Product Images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Public Upload Product Images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images');
CREATE POLICY "Public Update Product Images" ON storage.objects FOR UPDATE USING (bucket_id = 'product-images');

-- =======================================================
-- SEED INITIAL PRODUCTS DATA
-- =======================================================
INSERT INTO public.products (name, category, price, original_price, badge, images, description, details, in_stock, rating)
VALUES
(
  'Cozy Cloud Bunny Plushie',
  'plushies',
  34.99,
  42.00,
  'Bestseller',
  ARRAY['https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=800&auto=format&fit=crop&q=60'],
  'Handcrafted with premium velvet chenille yarn. Super squishy and hypoallergenic for all ages.',
  ARRAY['Height: 25cm', 'Material: 100% Polyester Chenille', 'Care: Hand wash cold'],
  true,
  4.9
),
(
  'Retro Pastel Granny Tote',
  'wearables',
  48.00,
  55.00,
  'Handmade',
  ARRAY['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&auto=format&fit=crop&q=60'],
  'Vibrant 70s inspired floral granny square tote bag with reinforced linen interior lining.',
  ARRAY['Dimensions: 35 x 40 cm', 'Material: Soft Cotton Blend', 'Interior Pocket Included'],
  true,
  5.0
),
(
  'Blooming Sunflower Coaster Set',
  'home-decor',
  22.50,
  NULL,
  'Gift Favorite',
  ARRAY['https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=60'],
  'Set of 4 heat-resistant crochet sunflower coasters to brighten up your coffee table.',
  ARRAY['Set of 4', 'Material: 100% Mercerized Cotton', 'Diameter: 12cm'],
  true,
  4.8
);
