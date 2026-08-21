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

        {/* Categories Grid - Consistent on Mobile & Desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6">
          {PRODUCT_CATEGORIES.filter(c => c.id !== 'all').map((cat) => (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className="group cursor-pointer p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFEECC]/40 border border-[#FEBBCC]/30 hover:border-[#D66A8A] shadow-xs hover:shadow-soft-pink transition-all duration-300 transform hover:-translate-y-1 text-center flex flex-col items-center justify-between"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#FFFDF9] shadow-inner flex items-center justify-center text-2xl sm:text-3xl group-hover:scale-110 transition-transform duration-300">
                {cat.icon}
              </div>

              <div className="mt-3 sm:mt-4">
                {cat.badge && (
                  <span className="inline-block px-2 py-0.5 text-[9px] sm:text-[10px] font-bold bg-[#FEBBCC] text-[#3A2E2B] rounded-full mb-1">
                    {cat.badge}
                  </span>
                )}
                <h3 className="text-xs sm:text-base font-bold text-[#3A2E2B] group-hover:text-[#D66A8A] transition-colors">
                  {cat.name}
                </h3>
              </div>

              <div className="mt-2 sm:mt-4 flex items-center space-x-1 text-[11px] sm:text-xs font-semibold text-[#D66A8A] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <span>Browse</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
