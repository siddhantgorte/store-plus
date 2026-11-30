import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('storeplus_token'));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('storeplus_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('storeplus_token')));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('storeplus_token', nextToken);
    localStorage.setItem('storeplus_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('storeplus_token');
    localStorage.removeItem('storeplus_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrateUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await authApi.me();
        if (active && data?.user) {
          setUser(data.user);
          localStorage.setItem('storeplus_user', JSON.stringify(data.user));
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateUser();

    const handleUnauthorized = () => clearSession();
    window.addEventListener('storeplus:unauthorized', handleUnauthorized);
    return () => {
      active = false;
      window.removeEventListener('storeplus:unauthorized', handleUnauthorized);
    };
  }, [token, clearSession]);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    persistSession(data.token, data.user);
    return data;
  };

  const signup = async (payload) => {
    const data = await authApi.signup(payload);
    persistSession(data.token, data.user);
    return data;
  };

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
