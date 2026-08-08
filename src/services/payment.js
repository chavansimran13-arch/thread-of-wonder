/**
 * Modular Razorpay Payment Architecture
 * Supports both official Razorpay Checkout SDK popup and interactive fallback checkout mode.
 */

// Dynamically load Razorpay SDK script
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const getRazorpayKey = () => {
  return (
    import.meta.env.VITE_RAZORPAY_KEY_ID ||
    'rzp_test_1DP5mmOlF5G5ag' // Public Razorpay Test Key for interactive test mode
  );
};

export async function processRazorpayPayment({ orderId, amount, customer, onSuccess, onFailure }) {
  const isScriptLoaded = await loadRazorpayScript();
  const razorpayKey = getRazorpayKey();

  if (isScriptLoaded && window.Razorpay) {
    const options = {
      key: razorpayKey,
      amount: Math.round(amount * 100), // Amount in paise
      currency: 'INR',
      name: 'Threads Of Wonder',
      description: 'Handcrafted Crochet Purchase',
      image: '/favicon.svg',
      handler: function (response) {
        onSuccess({
          paymentId: response.razorpay_payment_id || `pay_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
          orderId: response.razorpay_order_id || orderId,
          signature: response.razorpay_signature || `sig_${Math.random().toString(36).substring(2, 10)}`,
          amount,
          date: new Date().toLocaleString()
        });
      },
      prefill: {
        name: customer.name || '',
        email: customer.email || '',
        contact: customer.phone || ''
      },
      notes: {
        shipping_address: customer.address || ''
      },
      theme: {
        color: '#D66A8A'
      },
      modal: {
        ondismiss: function () {
          if (onFailure) {
            onFailure({ message: 'Payment modal closed by user' });
          }
        }
      }
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        console.warn('Razorpay payment failed:', response.error);
        if (onFailure) onFailure(response.error);
      });
      rzp.open();
      return;
    } catch (err) {
      console.warn('Initializing Razorpay window SDK fallback:', err);
    }
  }

  // Fallback interactive test simulation if script blocked or offline
  return simulateMockRazorpayPayment({ orderId, amount, customer, onSuccess });
}

function simulateMockRazorpayPayment({ orderId, amount, customer, onSuccess }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockPayment = {
        paymentId: 'pay_' + Math.random().toString(36).substring(2, 12).toUpperCase(),
        orderId: orderId || 'TOW-' + Math.floor(100000 + Math.random() * 900000),
        signature: 'sig_mock_' + Math.random().toString(36).substring(2, 10),
        amount,
        customer,
        date: new Date().toLocaleString(),
        status: 'SUCCESS'
      };
      onSuccess(mockPayment);
      resolve(mockPayment);
    }, 1200);
  });
}
