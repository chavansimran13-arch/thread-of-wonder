import React from 'react';
import { Sparkles, Heart } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-gradient-to-r from-[#D66A8A] via-[#E8A5B8] to-[#D66A8A] text-white text-xs py-2 px-4 text-center font-medium shadow-sm flex items-center justify-center space-x-2">
      <Sparkles className="w-3.5 h-3.5 animate-pulse text-[#FFEECC]" />
      <span>
        🌸 <span className="font-semibold">Grand Opening Special:</span> Use code <strong className="bg-white/20 px-2 py-0.5 rounded text-white font-mono">WONDER10</strong> for 10% OFF | Free Shipping on orders over ₹1499!
      </span>
      <Heart className="w-3.5 h-3.5 fill-current text-[#FEBBCC] animate-bounce" />
    </div>
  );
}
