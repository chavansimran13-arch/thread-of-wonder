import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Ribbon, CheckCircle2, Camera, Upload, RefreshCw, Check, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { fetchProducts, getLeadArtisanPhoto, saveLeadArtisanPhoto, DEFAULT_LEAD_ARTISAN_PHOTO } from '../../services/db';
import { uploadProductImage } from '../../services/storage';
import { useAuth } from '../../context/AuthContext';

export default function ArtistStorySection({ onRequestCustom }) {
  const { isAdmin } = useAuth();
  const [artisanImage, setArtisanImage] = useState(getLeadArtisanPhoto());
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const loadStoryPhoto = () => {
      const stored = getLeadArtisanPhoto();
      if (isMounted && stored) {
        setArtisanImage(stored);
      }
    };

    loadStoryPhoto();

    const handlePhotoUpdated = (e) => {
      if (e.detail) {
        setArtisanImage(e.detail);
      } else {
        setArtisanImage(getLeadArtisanPhoto());
      }
    };

    window.addEventListener('artisanPhotoUpdated', handlePhotoUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener('artisanPhotoUpdated', handlePhotoUpdated);
    };
  }, []);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadedUrl = await uploadProductImage(file);
      if (uploadedUrl) {
        setArtisanImage(uploadedUrl);
        saveLeadArtisanPhoto(uploadedUrl);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error uploading artisan photo:', err);
    } finally {
      setIsUploading(false);
      setShowUploadModal(false);
    }
  };

  const handleUrlSubmit = (e) => {
    e.preventDefault();
    if (urlInput.trim()) {
      const finalUrl = urlInput.trim();
      setArtisanImage(finalUrl);
      saveLeadArtisanPhoto(finalUrl);
      setUrlInput('');
      setShowUploadModal(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3000);
    }
  };

  const handleResetPhoto = () => {
    saveLeadArtisanPhoto(DEFAULT_LEAD_ARTISAN_PHOTO);
    setArtisanImage(DEFAULT_LEAD_ARTISAN_PHOTO);
    setShowUploadModal(false);
  };

  return (
    <section className="py-16 lg:py-24 bg-[#FFFDF9] relative overflow-hidden border-y border-[#FEBBCC]/30">
      
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        className="hidden"
      />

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
              className="relative w-full max-w-md group"
            >
              {/* Main Photo directly mirroring the reference image concept */}
              <div className="relative rounded-3xl p-4 bg-[#FFEECC] shadow-xl border-4 border-white transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="relative overflow-hidden rounded-2xl aspect-3/4 bg-gray-100">
                  {artisanImage ? (
                    <img
                      src={artisanImage}
                      alt="Lead Artisan & Founder"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-[#FFF5F7] to-[#FFEECC] text-[#D66A8A] p-6 text-center">
                      <Camera className="w-12 h-12 mb-2 stroke-[1.5]" />
                      <p className="text-sm font-bold">No Artisan Photo</p>
                      <p className="text-xs text-[#8C7A75] mt-1">Upload your own photo to feature here</p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3A2E2B]/60 via-transparent to-transparent" />

                  {/* Change Photo Overlay Button (Artisan Admin Only) */}
                  {isAdmin && (
                    <div className="absolute top-4 right-4 z-20">
                      <button
                        type="button"
                        onClick={() => setShowUploadModal(true)}
                        className="px-3.5 py-2 bg-white/95 backdrop-blur-md text-[#D66A8A] font-bold text-xs rounded-full shadow-lg border border-[#FEBBCC] hover:bg-[#D66A8A] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer transform hover:scale-105"
                        title="Upload your own Lead Artisan Photo"
                      >
                        {isUploading ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <Camera className="w-3.5 h-3.5" />
                            <span>Change Photo</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Success Toast Banner */}
                  {uploadSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-16 right-4 z-20 px-3 py-1.5 bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Artisan Photo Updated!</span>
                    </motion.div>
                  )}
                </div>

                {/* Handwritten Tag directly echoing reference image */}
                <div className="absolute top-8 left-8 bg-[#FFFDF9]/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-md border border-[#FEBBCC]/50 pointer-events-none">
                  <p className="text-xl sm:text-2xl font-script text-[#D66A8A] font-bold">
                    handmade with love ♡
                  </p>
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-white pointer-events-none">
                  <p className="text-xs uppercase tracking-widest font-semibold opacity-90">Lead Artisan & Founder</p>
                  <p className="text-xl font-serif font-bold">Crafted loop by loop, for your special moments.</p>
                </div>
              </div>

              {/* Floating Flower Decoration */}
              <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-[#FEBBCC] rounded-full flex items-center justify-center text-4xl shadow-lg animate-bounce pointer-events-none">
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
                className="w-full sm:w-auto px-7 py-3.5 bg-[#D66A8A] text-white font-semibold rounded-full shadow-soft-pink hover:bg-[#C25475] transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>Request Custom Creation</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="w-full sm:w-auto px-6 py-3.5 bg-white border border-[#FEBBCC] text-[#D66A8A] font-bold rounded-full hover:bg-[#FFF5F7] transition-all flex items-center justify-center space-x-2 cursor-pointer text-sm"
                >
                  <Camera className="w-4 h-4" />
                  <span>Upload Lead Artisan Photo</span>
                </button>
              )}
            </div>

          </div>

        </div>
      </div>

      {/* UPLOAD LEAD ARTISAN PHOTO MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-md p-6 bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC] space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#FEBBCC]/30 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-[#FFEECC] text-[#D66A8A] rounded-xl">
                  <Camera className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-lg text-[#3A2E2B]">Upload Lead Artisan Photo</h3>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 text-[#8C7A75] hover:text-[#3A2E2B] rounded-full hover:bg-black/5"
              >
                ✕
              </button>
            </div>

            {/* Current Photo Preview */}
            <div className="flex items-center space-x-4 p-3 bg-white border border-[#F3E8DE] rounded-2xl">
              <img
                src={artisanImage}
                alt="Current artisan preview"
                className="w-16 h-20 object-cover rounded-xl border border-[#FEBBCC]"
              />
              <div className="flex-1">
                <p className="text-xs font-bold text-[#3A2E2B]">Current Lead Artisan Photo</p>
                <p className="text-[11px] text-[#8C7A75] mt-0.5">Select a new image file from your device or paste a photo link.</p>
              </div>
            </div>

            {/* Option 1: File Upload from device */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#3A2E2B]">Option 1: Upload Image File</label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full py-3.5 px-4 bg-[#D66A8A] hover:bg-[#C25475] text-white font-bold text-xs rounded-2xl shadow-soft-pink transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Compressing & Uploading Photo...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Choose Photo from Device / Computer</span>
                  </>
                )}
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#FEBBCC]/40"></div>
              <span className="shrink mx-3 text-[11px] font-bold text-[#8C7A75] uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-[#FEBBCC]/40"></div>
            </div>

            {/* Option 2: Image URL */}
            <form onSubmit={handleUrlSubmit} className="space-y-3">
              <label className="block text-xs font-bold text-[#3A2E2B]">Option 2: Direct Image URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/artisan-photo.jpg"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="flex-1 p-2.5 bg-white border border-[#E8DCD5] rounded-xl text-xs text-[#3A2E2B] focus:border-[#D66A8A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!urlInput.trim()}
                  className="px-4 py-2.5 bg-[#FFEECC] text-[#D66A8A] font-bold text-xs rounded-xl hover:bg-[#FEBBCC]/40 transition-all disabled:opacity-50"
                >
                  Apply
                </button>
              </div>
            </form>

            <div className="pt-2 border-t border-[#FEBBCC]/30 flex justify-between items-center">
              <button
                type="button"
                onClick={handleResetPhoto}
                className="text-[11px] font-semibold text-[#8C7A75] hover:text-[#D66A8A] flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Default Photo</span>
              </button>

              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 bg-white border border-[#E8DCD5] text-[#8C7A75] font-bold text-xs rounded-xl hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}


