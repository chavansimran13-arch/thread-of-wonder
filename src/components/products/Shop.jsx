import React, { useState, useEffect } from 'react';
import { PRODUCTS } from '../../data/products';
import { PRODUCT_CATEGORIES } from '../../data/categories';
import ProductCard from './ProductCard';
import { SlidersHorizontal, Search, Sparkles } from 'lucide-react';
import { fetchProducts, subscribeToProductChanges, getStoredLocalProducts } from '../../services/db';

export default function Shop({ initialCategory = 'all', onQuickView, onEditProduct }) {
  const [productsList, setProductsList] = useState(() => getStoredLocalProducts());
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(15000);

  // Sync initialCategory prop whenever navigation switches category (e.g. from Home category grid)
  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  useEffect(() => {
    let isMounted = true;
    const loadData = () => {
      fetchProducts().then((data) => {
        if (isMounted && data && data.length > 0) {
          setProductsList(data);
        }
      });
    };

    loadData();

    const unsubscribe = subscribeToProductChanges(loadData);
    window.addEventListener('productsUpdated', loadData);
    return () => {
      isMounted = false;
      unsubscribe();
      window.removeEventListener('productsUpdated', loadData);
    };
  }, []);

  // Exact category and multi-category array matching logic
  let filtered = productsList.filter((p) => {
    const pCat = (p.category || '').toLowerCase();
    const sCat = (selectedCategory || 'all').toLowerCase();
    
    let matchCategory = sCat === 'all';
    if (!matchCategory) {
      const prodCats = Array.isArray(p.categories) && p.categories.length > 0
        ? p.categories.map(c => String(c).toLowerCase())
        : [pCat];

      matchCategory = prodCats.includes(sCat) || pCat === sCat;

      if (!matchCategory) {
        if (sCat === 'flower-bouquets') {
          matchCategory = prodCats.some(c => c === 'flower-bouquets' || c.includes('bouquet'));
        } else if (sCat === 'flowers') {
          matchCategory = prodCats.some(c => c === 'flowers' || c === 'flower' || c === 'single-flower');
        } else if (sCat === 'mini-plushies') {
          matchCategory = prodCats.some(c => c.includes('plush'));
        } else if (sCat === 'hair-accessories') {
          matchCategory = prodCats.some(c => c.includes('hair') || c.includes('clip'));
        } else if (sCat === 'charms') {
          matchCategory = prodCats.some(c => c.includes('charm'));
        } else if (sCat === 'keychains') {
          matchCategory = prodCats.some(c => c.includes('keychain') || c.includes('key'));
        } else if (sCat === 'bookmarks') {
          matchCategory = prodCats.some(c => c.includes('bookmark'));
        } else if (sCat === 'gift-boxes') {
          matchCategory = prodCats.some(c => c.includes('gift') || c.includes('box'));
        } else if (sCat === 'custom-orders') {
          matchCategory = prodCats.some(c => c.includes('custom'));
        }
      }
    }
    
    const nameMatch = (p.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const catMatch = (p.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchSearch = nameMatch || descMatch || catMatch;
    
    const priceNum = Number(p.price) || 0;
    const matchPrice = maxPrice ? priceNum <= maxPrice : true;
    
    return matchCategory && matchSearch && matchPrice;
  });


  // Sort logic
  if (sortBy === 'price-low') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return (
    <div className="py-12 bg-yarn-knit min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 bg-[#FFEECC] text-[#D66A8A] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Handmade Boutique Collection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#3A2E2B]">
            Handstitched Treasures Store
          </h1>
        </div>

        {/* Search & Filter Control Bar */}
        <div className="p-4 sm:p-6 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Category Tabs */}
          <div className="flex space-x-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-[#D66A8A] text-white shadow-soft-pink'
                    : 'bg-[#FFEECC]/40 text-[#3A2E2B] hover:bg-[#FFEECC]'
                }`}
              >
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0">
            <div className="flex items-center space-x-2 text-xs font-bold text-[#7A6965]">
              <SlidersHorizontal className="w-4 h-4 text-[#D66A8A]" />
              <span>Sort:</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-xs font-semibold text-[#3A2E2B] focus:outline-hidden"
            >
              <option value="featured">Featured / Artisan Pick</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Customer Rating</option>
            </select>
          </div>

        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-[#FFFDF9] rounded-3xl border border-[#FEBBCC]/40 space-y-3">
            <span className="text-4xl">🌷</span>
            <h3 className="text-xl font-bold text-[#3A2E2B]">No items match your selected filter</h3>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setMaxPrice(3500);
              }}
              className="px-6 py-2 bg-[#D66A8A] text-white text-xs font-bold rounded-full"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onEditProduct={onEditProduct}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
