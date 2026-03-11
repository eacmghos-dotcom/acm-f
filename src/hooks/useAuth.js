import { useState, useEffect, createContext, useContext } from 'react';
import { supabase, signIn, signOut, getCurrentUser } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check existing session on mount
    getCurrentUser().then(u => { setUser(u); setLoading(false); }).catch(() => setLoading(false));

    // Listen for auth state changes (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const u = await getCurrentUser();
        setUser(u);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      await signIn(email, password);
      // user is set via onAuthStateChange above
    } catch (err) {
      setError(err.message || 'Identifiant ou mot de passe incorrect');
      throw err;
    }
  };

  const logout = async () => {
    await signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, setError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
