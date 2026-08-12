import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, Sparkles, LogIn, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal({ isOpen, onClose }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, signInWithGoogle, isConfigured } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setPassword('');
      setFullName('');
      setErrorMsg('');
      setSuccessMsg('');
      setIsSignUp(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setErrorMsg('');
    setSuccessMsg('');
    setIsSignUp(false);
    onClose();
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsSubmitting(true);

    try {
      if (isSignUp) {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name');
        }
        await signUp({ email, password, fullName });
        setSuccessMsg('Account created successfully! Check your email to confirm registration or sign in.');
      } else {
        await signIn({ email, password });
        setSuccessMsg('Welcome back to Thread of Wonder!');
        setTimeout(() => {
          handleClose();
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.message || 'An authentication error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setErrorMsg('');
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to initialize Google login');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-md overflow-hidden bg-[#FFFDF9] rounded-3xl shadow-2xl border border-[#F3E8DE]"
        >
          {/* Header Bar */}
          <div className="relative px-6 pt-8 pb-6 bg-gradient-to-b from-[#FFF5F7] to-[#FFFDF9]">
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-[#8C7A75] hover:text-[#3A2E2B] transition-colors rounded-full hover:bg-black/5"
            >
              <X size={20} />
            </button>

            <div className="flex justify-center mb-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#FEBBCC]/30 border border-[#FEBBCC]">
                <Sparkles size={24} className="text-[#D96B84]" />
              </div>
            </div>

            <h3 className="text-2xl font-serif text-center font-bold text-[#3A2E2B]">
              {isSignUp ? 'Join Thread of Wonder' : 'Welcome Back'}
            </h3>
            <p className="text-sm text-center text-[#8C7A75] mt-1">
              {isSignUp
                ? 'Create an account to save your favorite crochet items and track custom orders.'
                : 'Sign in to access your saved wishlist, orders, and custom studio requests.'}
            </p>
          </div>

          {/* Configuration Banner if credentials not configured */}
          {!isConfigured && (
            <div className="mx-6 my-2 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-800">
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600" />
              <div>
                <strong>Supabase Setup Required:</strong> Add your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file to enable live authentication.
              </div>
            </div>
          )}

          {/* Form */}
          <div className="px-6 pb-8">
            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
                <AlertCircle size={16} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-700">
                <CheckCircle2 size={16} className="shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-semibold text-[#5A4B46] mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A75]" />
                    <input
                      type="text"
                      required={isSignUp}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aditya Ghune"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:outline-none focus:border-[#D96B84] transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#5A4B46] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A75]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:outline-none focus:border-[#D96B84] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5A4B46] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A75]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E8DCD5] rounded-xl text-sm text-[#3A2E2B] focus:outline-none focus:border-[#D96B84] transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3 px-4 bg-[#D96B84] hover:bg-[#C25870] active:scale-[0.98] text-white font-medium rounded-xl shadow-md shadow-[#D96B84]/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isSignUp ? (
                  <>
                    <UserPlus size={18} />
                    Create Account
                  </>
                ) : (
                  <>
                    <LogIn size={18} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E8DCD5]" />
              </div>
              <span className="relative px-3 text-xs bg-[#FFFDF9] text-[#8C7A75]">
                or continue with
              </span>
            </div>

            {/* Google OAuth Button */}
            <button
              onClick={handleGoogleLogin}
              type="button"
              className="w-full py-2.5 px-4 bg-white hover:bg-gray-50 border border-[#E8DCD5] text-[#3A2E2B] font-medium rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google
            </button>

            {/* Switch Mode Toggle */}
            <div className="mt-6 text-center text-xs text-[#8C7A75]">
              {isSignUp ? 'Already have an account?' : "Don't have an account yet?"}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="font-semibold text-[#D96B84] hover:underline"
              >
                {isSignUp ? 'Sign In' : 'Create Account'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
