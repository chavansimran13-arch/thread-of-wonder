import React, { useState } from 'react';
import { Mail, MessageCircle, MapPin, Send, Phone, Heart, Sparkles, Camera, Globe } from 'lucide-react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="py-12 bg-yarn-knit min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 bg-[#FFEECC] text-[#D66A8A] px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>We Love Hearing From You</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#3A2E2B]">
            Connect With Our Artist
          </h1>
          <p className="text-sm text-[#7A6965] max-w-md mx-auto">
            Questions about yarn shades, shipping dates, or custom orders? Drop a message or reach us on social media!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Social Cards */}
          <div className="lg:col-span-5 space-y-4">
            
            <a
              href="https://wa.me/919876543210"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xs hover:shadow-soft-pink transition-all flex items-center space-x-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#25D366]/10 text-[#25D366] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#3A2E2B]">Chat on WhatsApp</h4>
                <p className="text-xs text-[#7A6965]">+91 98765 43210 (Quick Replies)</p>
              </div>
            </a>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xs hover:shadow-soft-pink transition-all flex items-center space-x-4 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#D66A8A]/10 text-[#D66A8A] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                <Camera className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#3A2E2B]">Follow on Instagram</h4>
                <p className="text-xs text-[#7A6965]">@threadsofwonder.crochet</p>
              </div>
            </a>

            <div className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xs flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFEECC] text-[#D66A8A] flex items-center justify-center text-2xl">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#3A2E2B]">Email Inquiry</h4>
                <p className="text-xs text-[#7A6965]">hello@threadsofwonder.com</p>
              </div>
            </div>

            {/* Google Maps Visual Container */}
            <div className="p-5 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xs space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold text-[#3A2E2B] uppercase tracking-wider">
                <MapPin className="w-4 h-4 text-[#D66A8A]" />
                <span>Boutique Studio Location</span>
              </div>
              <div className="relative aspect-16/9 rounded-2xl overflow-hidden border border-[#FEBBCC] bg-[#FFEECC]/40 flex items-center justify-center text-center p-4">
                <div className="space-y-1">
                  <span className="text-2xl">📍</span>
                  <p className="text-xs font-bold text-[#3A2E2B]">Threads Of Wonder Artisan Studio</p>
                  <p className="text-[11px] text-[#7A6965]">Indiranagar 100ft Road, Bengaluru, Karnataka 560038</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Inquiry Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 rounded-3xl bg-[#FFFDF9] border border-[#FEBBCC]/40 shadow-xl space-y-6">
            <h3 className="text-2xl font-serif font-bold text-[#3A2E2B]">
              Send us a Soft Message
            </h3>

            {submitted ? (
              <div className="p-8 text-center bg-[#FFEECC]/30 rounded-2xl space-y-3">
                <span className="text-4xl">💌</span>
                <h4 className="text-xl font-bold text-[#3A2E2B]">Message Sent!</h4>
                <p className="text-xs text-[#7A6965]">Thank you for reaching out. We will get back to you shortly!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Your Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#3A2E2B] mb-1">Your Message</label>
                  <textarea
                    rows="4"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what you have in mind..."
                    className="w-full p-3 bg-[#FFFDF9] border border-[#FEBBCC] rounded-xl text-sm font-medium focus:outline-hidden focus:border-[#D66A8A]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 bg-gradient-to-r from-[#D66A8A] to-[#FEBBCC] text-white font-bold rounded-full shadow-soft-pink hover:scale-101 transition-all flex items-center justify-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
