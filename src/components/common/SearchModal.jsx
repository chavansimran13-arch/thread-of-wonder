import React, { useState, useEffect } from 'react';
import { X, Search, Sparkles, ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { fetchProducts } from '../../services/db';

export default function SearchModal({ isOpen, onClose, onSelectProduct }) {
  const [query, setQuery] = useState('');
  const [productsList, setProductsList] = useState(PRODUCTS);

  useEffect(() => {
    if (isOpen) {
      fetchProducts().then((data) => {
        if (data && data.length > 0) setProductsList(data);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredProducts = query.trim() === ''
    ? []
    : productsList.filter((p) => {
        const q = query.toLowerCase();
        const cats = Array.isArray(p.categories) && p.categories.length > 0 ? p.categories : [p.category || ''];
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          cats.some((c) => String(c).toLowerCase().includes(q))
        );
      });


  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/50 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-2xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden">
        
        {/* Search Input Bar */}
        <div className="p-4 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center space-x-3">
          <Search className="w-5 h-5 text-[#D66A8A]" />
          <input
            type="text"
            placeholder="Search crochet flowers, plushies, bookmarks, charms..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-base font-semibold text-[#3A2E2B] focus:outline-hidden"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-xs text-[#7A6965] hover:text-[#D66A8A]">
              Clear
            </button>
          )}
          <button onClick={onClose} className="p-1.5 text-[#3A2E2B] hover:text-[#D66A8A]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-3">
          {query.trim() === '' ? (
            <div className="p-4 text-center space-y-3">
              <span className="text-xs font-bold text-[#7A6965] uppercase tracking-wider block">Popular Searches</span>
              <div className="flex flex-wrap justify-center gap-2">
                {['Tulip Bouquet', 'Daisy Hair Clip', 'Sleepy Bear', 'Strawberry Charm', 'Sprout Bookmark', 'Gift Box'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-3.5 py-1.5 bg-[#FFEECC] text-[#3A2E2B] rounded-full text-xs font-semibold hover:bg-[#FFDDCC] transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#7A6965]">
              No creations found for "{query}". Try searching for "Bouquet", "Bear", or "Daisy".
            </div>
          ) : (
            filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => {
                  onSelectProduct(p);
                  onClose();
                }}
                className="flex items-center space-x-4 p-3 rounded-2xl hover:bg-[#FFEECC]/40 cursor-pointer border border-transparent hover:border-[#FEBBCC]/40 transition-all"
              >
                <img src={p.images[0]} alt={p.name} className="w-14 h-14 object-cover rounded-xl border border-[#FEBBCC]" />
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-[#3A2E2B]">{p.name}</h4>
                  <span className="text-xs text-[#7A6965] uppercase tracking-wider">{p.category}</span>
                </div>
                <span className="text-sm font-bold text-[#D66A8A]">₹{p.price}</span>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
