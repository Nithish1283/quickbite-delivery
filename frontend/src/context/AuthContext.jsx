import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Load current user profile if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
        } catch (err) {
          console.warn('Failed to load user session', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: jwtToken, ...userData } = res.data;
    localStorage.setItem('token', jwtToken);
    setToken(jwtToken);
    setUser(userData);
    return userData;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { token: jwtToken, ...data } = res.data;
    localStorage.setItem('token', jwtToken);
    setToken(jwtToken);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // One-click demo login helper for convenience
  const loginAsDemo = async (roleType) => {
    const credentials = {
      CUSTOMER: { email: 'customer@demo.com', password: 'password123' },
      VENDOR: { email: 'vendor@demo.com', password: 'password123' },
      DELIVERY_PARTNER: { email: 'delivery@demo.com', password: 'password123' },
      ADMIN: { email: 'admin@demo.com', password: 'password123' },
    };

    const target = credentials[roleType] || credentials.CUSTOMER;
    return await login(target.email, target.password);
  };

  const isCustomer = user?.role === 'ROLE_CUSTOMER' || !user;
  const isVendor = user?.role === 'ROLE_VENDOR' || user?.role === 'ROLE_ADMIN';
  const isDelivery = user?.role === 'ROLE_DELIVERY_PARTNER' || user?.role === 'ROLE_ADMIN';
  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        loginAsDemo,
        isCustomer,
        isVendor,
        isDelivery,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
