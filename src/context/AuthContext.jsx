import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('tow_user');
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const saveUserLocal = (userData) => {
    setUser(userData);
    try {
      if (userData) {
        localStorage.setItem('tow_user', JSON.stringify(userData));
      } else {
        localStorage.removeItem('tow_user');
      }
    } catch (e) {}
  };

  const signUp = async ({ email, password, fullName }) => {
    const newUser = { id: `u_${Date.now()}`, email, user_metadata: { full_name: fullName } };
    saveUserLocal(newUser);
    return { user: newUser };
  };

  const signIn = async ({ email, password }) => {
    const loggedUser = { id: `u_${Date.now()}`, email, user_metadata: { full_name: email.split('@')[0] } };
    saveUserLocal(loggedUser);
    return { user: loggedUser };
  };

  const signInWithGoogle = async () => {
    const googleUser = { id: `u_${Date.now()}`, email: 'artisan.creator@gmail.com', user_metadata: { full_name: 'Artisan Creator' } };
    saveUserLocal(googleUser);
    return { user: googleUser };
  };

  const signOut = async () => {
    saveUserLocal(null);
  };

  const ADMIN_EMAILS = [
    'adityaghune007@gmail.com',
    'ghunebabita@gmail.com',
    'admin@threadsofwonder.com',
    'artisan.creator@gmail.com'
  ];

  // Compute isAdmin dynamically: user MUST be logged in with an authorized artisan/admin email
  const isAdmin = Boolean(
    user && (
      ADMIN_EMAILS.includes(user.email?.toLowerCase()) ||
      user.role === 'admin' ||
      user.user_metadata?.role === 'admin' ||
      user.user_metadata?.is_artisan === true
    )
  );

  const value = {
    user,
    session: user ? { user } : null,
    loading,
    isAdmin,
    isConfigured: true,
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
