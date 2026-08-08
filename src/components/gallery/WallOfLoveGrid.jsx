import React, { useState, useEffect } from 'react';
import { GALLERY_ITEMS } from '../../data/gallery';
import { Sparkles, Heart, Eye, X } from 'lucide-react';
import { fetchReviews } from '../../services/db';

export default function WallOfLoveGrid() {
  const [items, setItems] = useState(GALLERY_ITEMS);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;
    fetchReviews().then((dbData) => {
      if (isMounted && dbData && dbData.length > 0) {
        // Map DB reviews to gallery format
        const mapped = dbData.map((r) => ({
          id: r.id,
          title: r.product_name || r.user_name || 'Customer Moment',
          tag: 'Customer Moments',
          image: r.photo_url || 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=800&q=80',
          caption: r.comment
        }));
        setItems([...mapped, ...GALLERY_ITEMS]);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const filters = ['All', 'Artist Studio', 'Customer Moments', 'Custom Orders', 'Unboxing'];

  const filteredItems = activeFilter === 'All'
    ? items
    : items.filter((item) => item.tag === activeFilter);

  return (
    <div className="py-12 bg-yarn-knit min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center space-x-2 bg-[#FFEECC] text-[#D66A8A] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Pinterest & Instagram Wall of Love</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#3A2E2B]">
            Handmade Gallery & Studio Behind-the-Scenes
          </h1>
          <p className="text-sm text-[#7A6965] max-w-xl mx-auto">
            Take a peak inside our cozy studio, explore customer unboxing moments, and witness our latest bespoke creations.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeFilter === f
                  ? 'bg-[#D66A8A] text-white shadow-soft-pink'
                  : 'bg-[#FFFDF9] text-[#3A2E2B] border border-[#FEBBCC] hover:bg-[#FFEECC]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedImage(item)}
              className="group relative rounded-3xl overflow-hidden bg-[#FFFDF9] border border-[#FEBBCC]/30 shadow-xs hover:shadow-luxury-hover cursor-pointer transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="aspect-4/5 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#3A2E2B]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end text-white">
                <span className="text-xs font-bold text-[#FEBBCC] uppercase tracking-wider">{item.tag}</span>
                <h3 className="text-lg font-serif font-bold mt-0.5">{item.title}</h3>
                <p className="text-xs text-white/90 line-clamp-2 mt-1">{item.caption}</p>
              </div>

              <div className="absolute top-4 right-4 bg-[#FFFDF9]/80 backdrop-blur-md p-2 rounded-full text-[#D66A8A] opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {selectedImage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4" onClick={() => setSelectedImage(null)}>
            <div className="relative max-w-3xl w-full bg-[#FFFDF9] rounded-3xl overflow-hidden shadow-2xl p-4 sm:p-6" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 bg-[#FFEECC] rounded-full text-[#3A2E2B] hover:text-[#D66A8A]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-4/3 rounded-2xl overflow-hidden mb-4">
                <img src={selectedImage.image} alt={selectedImage.title} className="w-full h-full object-cover" />
              </div>

              <span className="text-xs font-bold text-[#D66A8A] uppercase tracking-wider">{selectedImage.tag}</span>
              <h2 className="text-2xl font-serif font-bold text-[#3A2E2B] mt-1">{selectedImage.title}</h2>
              <p className="text-sm text-[#7A6965] mt-2">{selectedImage.caption}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
