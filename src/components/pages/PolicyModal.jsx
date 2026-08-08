import React from 'react';
import { X, ShieldCheck, Truck, HelpCircle, FileText } from 'lucide-react';

export default function PolicyModal({ type, onClose }) {
  if (!type) return null;

  const contentMap = {
    faq: {
      title: 'Frequently Asked Questions & Care Instructions',
      icon: <HelpCircle className="w-6 h-6 text-[#D66A8A]" />,
      body: (
        <div className="space-y-4 text-xs text-[#7A6965]">
          <div>
            <h4 className="font-bold text-[#3A2E2B] text-sm mb-1">Q: How do I clean my crochet flowers and plushies?</h4>
            <p>A: Dust off gently with a soft dry brush or use a hairdryer on cold/cool setting. For plushies, spot clean softly with damp cloth and mild soap. Never submerge in hot water or machine wash.</p>
          </div>
          <div>
            <h4 className="font-bold text-[#3A2E2B] text-sm mb-1">Q: Are the yarns safe for children and babies?</h4>
            <p>A: Yes! All items use 100% premium milk cotton yarn and hypoallergenic polyester fiberfill with safety eyes firmly secured.</p>
          </div>
          <div>
            <h4 className="font-bold text-[#3A2E2B] text-sm mb-1">Q: How long does a custom order take?</h4>
            <p>A: Single flowers and keychains take 2-3 crafting days. Full bouquets and custom hampers take 4-7 crafting days before dispatch.</p>
          </div>
        </div>
      )
    },
    shipping: {
      title: 'Shipping & Delivery Policy',
      icon: <Truck className="w-6 h-6 text-[#D66A8A]" />,
      body: (
        <div className="space-y-3 text-xs text-[#7A6965]">
          <p>• <strong>Free Shipping:</strong> Automatically unlocked on orders over ₹1499 across India.</p>
          <p>• <strong>Standard Shipping Fee:</strong> ₹99 for orders under ₹1499.</p>
          <p>• <strong>Delivery Timelines:</strong> Standard items dispatch within 2 business days. Delivery takes 3-5 business days depending on city.</p>
          <p>• <strong>Packaging:</strong> Shipped in sturdy protective kraft boxes with bubble wrap and satin ribbons.</p>
        </div>
      )
    },
    privacy: {
      title: 'Privacy Policy',
      icon: <ShieldCheck className="w-6 h-6 text-[#D66A8A]" />,
      body: (
        <div className="space-y-3 text-xs text-[#7A6965]">
          <p>Threads Of Wonder respects your privacy. We collect your shipping details and contact info strictly to fulfill your orders and send tracking updates.</p>
          <p>We do not store your credit card or UPI passwords. All payments are processed through encrypted 256-bit Razorpay PCI-DSS compliant servers.</p>
        </div>
      )
    },
    terms: {
      title: 'Terms of Service',
      icon: <FileText className="w-6 h-6 text-[#D66A8A]" />,
      body: (
        <div className="space-y-3 text-xs text-[#7A6965]">
          <p>By placing an order on Threads Of Wonder, you agree to our terms. Since all items are handcrafted by human hands loop by loop, slight organic variations in petal shape or shade may occur, adding to their unique charm.</p>
        </div>
      )
    }
  };

  const selected = contentMap[type] || contentMap.faq;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#FEBBCC]/40 overflow-hidden">
        
        <div className="p-6 bg-[#FFEECC]/40 border-b border-[#FEBBCC]/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {selected.icon}
            <h2 className="text-xl font-serif font-bold text-[#3A2E2B]">{selected.title}</h2>
          </div>
          <button onClick={onClose} className="p-2 text-[#3A2E2B] hover:text-[#D66A8A]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {selected.body}
        </div>

      </div>
    </div>
  );
}
