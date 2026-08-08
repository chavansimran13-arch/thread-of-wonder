import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Sign Up with Email & Password + Display Name
  const signUp = async ({ email, password, fullName }) => {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured yet. Please add your credentials to the .env file.");
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });
    if (error) throw error;
    return data;
  };

  // Sign In with Email & Password
  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured yet. Please add your credentials to the .env file.");
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (error) throw error;
    return data;
  };

  // Sign In with Google OAuth
  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured()) {
      throw new Error("Supabase is not configured yet. Please add your credentials to the .env file.");
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) throw error;
    return data;
  };

  // Sign Out
  const signOut = async () => {
    if (!isSupabaseConfigured()) {
      setUser(null);
      setSession(null);
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const ADMIN_EMAILS = [
    'adityaghune007@gmail.com',
    'ghunebabita@gmail.com',
    'admin@threadsofwonder.com'
  ];

  const isAdmin = Boolean(
    user && (ADMIN_EMAILS.includes(user.email?.toLowerCase()) || user.user_metadata?.role === 'admin')
  );

  const value = {
    user,
    session,
    loading,
    isAdmin,
    isConfigured: isSupabaseConfigured(),
    signUp,
    signIn,
    signInWithGoogle,
    signOut
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
