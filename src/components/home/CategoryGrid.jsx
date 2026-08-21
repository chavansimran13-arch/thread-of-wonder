import React from 'react';
import { PRODUCT_CATEGORIES } from '../../data/categories';
import { ArrowRight } from 'lucide-react';

export default function CategoryGrid({ onSelectCategory }) {
  return (
    <section className="py-16 bg-[#FFFDF9] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#D66A8A]">Explore Collections</span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#3A2E2B] mt-1">
              Curated Crochet Treasures
            </h2>
          </div>
          <p className="text-sm text-[#7A6965] max-w-md mt-2 md:mt-0">
            From eternal floral arrangements to adorable daily companions, discover hand-stitched warmth for every moment.
          </p>
        </div>

        {/* Mobile Horizontal Story Circles Carousel (Knotscape Mobile Style) */}
        <div className="sm:hidden -mx-4 px-4 overflow-x-auto no-scrollbar flex space-x-4 pb-4">
          {PRODUCT_CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="flex flex-col items-center flex-shrink-0 w-20 group text-center focus:outline-hidden"
            >
              <div className="relative p-1 rounded-full bg-gradient-to-tr from-[#D66A8A] via-[#FEBBCC] to-[#C9A876] shadow-xs group-active:scale-95 transition-transform">
                <div className="w-16 h-16 rounded-full bg-[#FBF8F3] border-2 border-white flex items-center justify-center text-2xl shadow-inner">
                  {cat.icon}
                </div>
                {cat.badge && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 text-[9px] font-bold bg-[#D66A8A] text-white rounded-full whitespace-nowrap shadow-xs">
                    {cat.badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-[#3A2E2B] mt-2 group-hover:text-[#D66A8A] line-clamp-1">
                {cat.name}
              </span>
            </button>
          ))}
        </div>

        {/* Desktop & Tablet Categories Grid */}
        <div className="hidden sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {PRODUCT_CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group cursor-pointer p-6 rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFEECC]/40 border border-[#FEBBCC]/30 hover:border-[#D66A8A] shadow-xs hover:shadow-soft-pink transition-all duration-300 transform hover:-translate-y-1 text-center flex flex-col items-center justify-between"
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FFFDF9] shadow-inner flex items-center justify-center text-3xl group-hover:scale-110 transition-transform duration-300">
                {cat.icon}
              </div>

              <div className="mt-4">
                {cat.badge && (
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full mb-1">
                    {cat.badge}
                  </span>
                )}
                <h3 className="text-base font-bold text-[#3A2E2B] group-hover:text-[#D66A8A] transition-colors">
                  {cat.name}
                </h3>
              </div>

              <div className="mt-4 flex items-center space-x-1 text-xs font-semibold text-[#D66A8A] opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Browse</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
