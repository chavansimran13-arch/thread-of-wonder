import React, { useState } from 'react';
import { Upload, Sparkles, Heart, Calendar, DollarSign, Palette, CheckCircle2, Image as ImageIcon } from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitCustomOrderRequest } from '../../services/db';

export default function CustomOrderStudio() {
  const [description, setDescription] = useState('');
  const [occasion, setOccasion] = useState('Birthday Gift');
  const [budget, setBudget] = useState(1800);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [selectedColors, setSelectedColors] = useState(['Dark Rose Pink (#D66A8A)', 'Cream White']);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [referenceId, setReferenceId] = useState('');

  const colorOptions = [
    { name: 'Dark Rose Pink (#D66A8A)', hex: '#D66A8A' },
    { name: 'Sweet Pink (#FEBBCC)', hex: '#FEBBCC' },
    { name: 'Warm Cream (#FFEECC)', hex: '#FFEECC' },
    { name: 'Soft Peach (#FFDDCC)', hex: '#FFDDCC' },
    { name: 'Matcha Green', hex: '#A8C3A0' },
    { name: 'Lavender Dream', hex: '#D8B4E2' },
    { name: 'Sunshine Yellow', hex: '#FFE680' },
    { name: 'Classic Red', hex: '#E65C5C' }
  ];

  const handleColorToggle = (colorName) => {
    if (selectedColors.includes(colorName)) {
      setSelectedColors(selectedColors.filter((c) => c !== colorName));
    } else {
      setSelectedColors([...selectedColors, colorName]);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ref = 'CUSTOM-' + Math.floor(100000 + Math.random() * 900000);
    setReferenceId(ref);

    await submitCustomOrderRequest({
      item_type: occasion,
      yarn_color: selectedColors.join(', '),
      custom_text: description,
      reference_image_url: uploadedImage,
      notes: `Budget: ₹${budget}, Expected Date: ${deliveryDate || 'Flexible'}`,
      customer_email: 'custom-user@example.com',
      status: 'Pending Quote'
    });

    setIsSubmitted(true);

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="py-12 bg-yarn-knit min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <div className="text-center mb-10 space-y-2">
          <div className="inline-flex items-center space-x-2 bg-[#FFEECC] text-[#D66A8A] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>Bespoke Handcrafted Creations</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#3A2E2B]">
            Request a Custom Crochet Creation
          </h1>
          <p className="text-sm sm:text-base text-[#7A6965] max-w-xl mx-auto">
            Have a unique idea, favorite color theme, or special photo inspiration? Tell us your dream design, and our lead artisan will bring it to life stitch by stitch.
          </p>
        </div>

        {/* Success View */}
        {isSubmitted ? (
          <div className="p-8 sm:p-12 bg-[#FFFDF9] rounded-3xl shadow-xl border border-[#FEBBCC] text-center space-y-6">
            <div className="w-20 h-20 bg-[#FFEECC] rounded-full flex items-center justify-center text-4xl mx-auto shadow-inner">
              🎨
            </div>
            <h2 className="text-3xl font-serif font-bold text-[#3A2E2B]">
              Custom Order Request Received!
            </h2>
            <p className="text-base text-[#7A6965] max-w-md mx-auto">
              Thank you! Your reference code is <strong className="text-[#D66A8A] font-mono text-lg">{referenceId}</strong>. Our artisan will review your design and message you on WhatsApp/Email within 24 hours with exact thread swatches and timeline.
            </p>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setUploadedImage(null);
                setDescription('');
              }}
              className="px-8 py-3.5 bg-[#D66A8A] text-white font-semibold rounded-full shadow-soft-pink hover:bg-[#C25475] transition-all"
            >
              Create Another Request
            </button>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="p-6 sm:p-10 bg-[#FFFDF9]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#FEBBCC]/40 space-y-8">
            
            {/* Step 1: Upload Inspiration Image */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-[#3A2E2B] uppercase tracking-wider flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-[#D66A8A]" />
                <span>1. Upload Inspiration Image / Photo (Optional)</span>
              </label>

              <div className="border-2 border-dashed border-[#FEBBCC] hover:border-[#D66A8A] rounded-2xl p-6 text-center bg-[#FFEECC]/20 transition-all relative">
                {uploadedImage ? (
                  <div className="relative inline-block">
                    <img src={uploadedImage} alt="Inspiration preview" className="w-40 h-40 object-cover rounded-xl shadow-md" />
                    <button
                      type="button"
                      onClick={() => setUploadedImage(null)}
                      className="absolute -top-2 -right-2 bg-[#D66A8A] text-white p-1 rounded-full text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex flex-col items-center justify-center space-y-2">
                    <Upload className="w-8 h-8 text-[#D66A8A] animate-bounce" />
                    <span className="text-xs font-semibold text-[#3A2E2B]">Click to browse or drop inspiration photo</span>
                    <span className="text-[10px] text-[#7A6965]">PNG, JPG, WEBP up to 10MB</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            {/* Step 2: Color Palette Swatches Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-[#3A2E2B] uppercase tracking-wider flex items-center space-x-2">
                <Palette className="w-4 h-4 text-[#D66A8A]" />
                <span>2. Preferred Yarn Colors</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {colorOptions.map((c) => {
                  const isSelected = selectedColors.includes(c.name);
                  return (
                    <button
                      type="button"
                      key={c.name}
                      onClick={() => handleColorToggle(c.name)}
                      className={`p-3 rounded-2xl border flex items-center space-x-2.5 text-xs font-semibold transition-all ${
                        isSelected
                          ? 'border-[#D66A8A] bg-[#FFEECC] text-[#3A2E2B] shadow-xs'
                          : 'border-[#FEBBCC]/40 bg-[#FFFDF9] text-[#7A6965] hover:bg-[#F5EBE6]'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full border border-black/10 shadow-xs" style={{ backgroundColor: c.hex }} />
                      <span className="truncate">{c.name.split(' (')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Details & Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Occasion */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">
                  Occasion / Theme
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-2xl text-sm font-medium text-[#3A2E2B] focus:outline-hidden focus:border-[#D66A8A]"
                >
                  <option>Birthday Gift</option>
                  <option>Anniversary Celebration</option>
                  <option>Baby Shower Keepsake</option>
                  <option>Wedding Flower Arrangement</option>
                  <option>Self-Care Desk Decor</option>
                  <option>Custom Plushie Companion</option>
                </select>
              </div>

              {/* Delivery Date */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">
                  Target Delivery Date
                </label>
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-2xl text-sm font-medium text-[#3A2E2B] focus:outline-hidden focus:border-[#D66A8A]"
                  required
                />
              </div>

            </div>

            {/* Budget Range Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-[#3A2E2B]">
                <span className="uppercase tracking-wider">Estimated Budget:</span>
                <span className="text-lg text-[#D66A8A] font-bold">₹{budget}</span>
              </div>
              <input
                type="range"
                min="500"
                max="10000"
                step="250"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-[#D66A8A]"
              />
              <div className="flex justify-between text-[11px] text-[#7A6965]">
                <span>₹500 (Mini Charm)</span>
                <span>₹5,000 (Grand Bouquet)</span>
                <span>₹10,000+ (Hamper Set)</span>
              </div>
            </div>

            {/* Description Text */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B]">
                Creation Details & Specific Notes
              </label>
              <textarea
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe size, flower preferences, custom text to write on card, or plushie details..."
                className="w-full p-4 bg-[#FFFDF9] border border-[#FEBBCC] rounded-2xl text-sm text-[#3A2E2B] focus:outline-hidden focus:border-[#D66A8A]"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold text-base rounded-full shadow-soft-pink hover:scale-101 transition-all flex items-center justify-center space-x-2"
            >
              <Heart className="w-5 h-5 fill-current" />
              <span>Submit Custom Request for Review</span>
            </button>

          </form>
        )}

      </div>
    </div>
  );
}
