import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axiosClient.get('/auth/me')
      .then((response) => {
        if (active) setUser(response.data?.data?.user || null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (email, password) => {
      await axiosClient.post('/auth/login', { email, password });
      let response;
      try {
        response = await axiosClient.get('/auth/me');
      } catch (error) {
        if (error?.code === 'UNAUTHORIZED') {
          throw new Error('Login diterima, tetapi sesi tidak terbaca. Periksa cookie sesi dan AUTH_TOKEN_SECRET pada backend.');
        }
        throw error;
      }

      const authenticatedUser = response.data?.data?.user;
      if (!authenticatedUser) {
        throw new Error('Server tidak mengembalikan sesi login yang valid.');
      }
      setUser(authenticatedUser);
      return authenticatedUser;
    },
    registerTutor: async (inviteCode, name, email, password) => {
      const response = await axiosClient.post('/auth/register/tutor', {
        invite_code: inviteCode,
        name,
        email,
        password,
      });
      return response.data.data.user;
    },
    updateProfile: async (payload) => {
      const response = await axiosClient.patch('/auth/profile', payload);
      const updatedUser = response.data?.data?.user;
      if (updatedUser) setUser(updatedUser);
      return updatedUser;
    },
    updatePassword: async (payload) => {
      await axiosClient.patch('/auth/password', payload);
    },
    logout: async () => {
      await axiosClient.post('/auth/logout');
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return context;
}
