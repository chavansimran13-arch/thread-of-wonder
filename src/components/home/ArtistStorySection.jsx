import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Ribbon, CheckCircle2 } from 'lucide-react';
import { fetchProducts } from '../../services/db';

export default function ArtistStorySection({ onRequestCustom }) {
  const [artisanImage, setArtisanImage] = useState('https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=900&q=80');

  useEffect(() => {
    let isMounted = true;
    const loadStoryPhoto = () => {
      fetchProducts().then((data) => {
        if (isMounted && data && data.length > 1) {
          // Use second item or plushie/custom item as artisan feature photo if available
          const pic = data[1]?.images?.[0] || data[0]?.images?.[0];
          if (pic) setArtisanImage(pic);
        }
      });
    };

    loadStoryPhoto();

    window.addEventListener('productsUpdated', loadStoryPhoto);
    return () => {
      isMounted = false;
      window.removeEventListener('productsUpdated', loadStoryPhoto);
    };
  }, []);

  return (
    <section className="py-16 lg:py-24 bg-[#FFFDF9] relative overflow-hidden border-y border-[#FEBBCC]/30">
      
      {/* Background Crochet Knitted Pattern Accent */}
      <div className="absolute inset-0 opacity-20 bg-crochet-texture pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Reference Image Inspired Photo Frame */}
          <div className="lg:col-span-6 relative flex justify-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative w-full max-w-md"
            >
              {/* Main Photo directly mirroring the reference image concept */}
              <div className="relative rounded-3xl p-4 bg-[#FFEECC] shadow-xl border-4 border-white transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="relative overflow-hidden rounded-2xl aspect-3/4">
                  <img
                    src={artisanImage}
                    alt="Handcrafted crochet studio creation"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3A2E2B]/50 via-transparent to-transparent" />
                </div>


                {/* Handwritten Tag directly echoing reference image */}
                <div className="absolute top-8 left-8 bg-[#FFFDF9]/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-md border border-[#FEBBCC]/50">
                  <p className="text-xl sm:text-2xl font-script text-[#D66A8A] font-bold">
                    handmade with love ♡
                  </p>
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <p className="text-xs uppercase tracking-widest font-semibold opacity-90">Lead Artisan & Founder</p>
                  <p className="text-xl font-serif font-bold">Crafted loop by loop, for your special moments.</p>
                </div>
              </div>

              {/* Floating Flower Decoration */}
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-[#FEBBCC] rounded-full flex items-center justify-center text-4xl shadow-lg animate-bounce">
                🌷
              </div>
            </motion.div>
          </div>

          {/* Right Column: Story Text & Brand Values */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-[#FFEECC] text-[#D66A8A] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Behind Every Stitch</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#3A2E2B] leading-tight">
              Where Passion Meets <span className="text-[#D66A8A]">Traditional Artistry</span>
            </h2>

            <p className="text-base text-[#7A6965] leading-relaxed">
              At <strong>Threads Of Wonder</strong>, we believe flowers shouldn't wither and gifts should carry soul. Every single bouquet, plushie, and accessory is meticulously crocheted by hand using premium, hypoallergenic milk cotton yarn.
            </p>

            <p className="text-base text-[#7A6965] leading-relaxed">
              Inspired by quiet afternoons, warm sunlight, and the pure joy of handmade gifting, our pieces are crafted to bring cozy elegance and Pinterest-worthy aesthetic into your everyday life.
            </p>

            {/* Quality Checkpoints */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                '100% Premium Milk Cotton Yarn',
                'Forever Blooms (Never Fade)',
                'Hypoallergenic & Child Safe',
                'Custom Colors & Personalized Cards'
              ].map((point, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm font-semibold text-[#3A2E2B]">
                  <CheckCircle2 className="w-4 h-4 text-[#D66A8A]" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Quote & CTA */}
            <div className="pt-4 flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={onRequestCustom}
                className="w-full sm:w-auto px-7 py-3.5 bg-[#D66A8A] text-white font-semibold rounded-full shadow-soft-pink hover:bg-[#C25475] transition-all flex items-center justify-center space-x-2"
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>Request Custom Creation</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
