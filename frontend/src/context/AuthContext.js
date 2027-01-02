import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import '../lib/api';
import { dashboardPath } from '../lib/roles';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const setToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false);
  const navigate = useNavigate();

  const fetchUser = useCallback(async () => {
    try {
      const res = await axios.get('/auth/me');
      setUser(res.data);
      setUnreachable(false);
    } catch (error) {
      // Only a refused token signs you out. A server that is restarting or busy doesn't.
      if (error.response?.status === 401) setToken(null);
      else setUnreachable(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setToken(token);
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  // A session that ends while you work leads to the sign-in page, not to errors.
  useEffect(() => {
    const id = axios.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401 && localStorage.getItem('token')) {
        setToken(null);
        setUser(null);
      }
      return Promise.reject(error);
    });
    return () => axios.interceptors.response.eject(id);
  }, []);

  const login = async (email, password) => {
    const trimmedEmail = email?.trim();
    const trimmedPassword = password?.trim();


    if (!trimmedEmail || !trimmedPassword) {
      return { success: false, error: 'Email and password are required' };
    }

    try {
      const res = await axios.post('/auth/login', { email: trimmedEmail, password: trimmedPassword });
      const { token, user } = res.data;

      setToken(token);
      setUser(user);
      setUnreachable(false);

      toast.success(`Welcome back, ${user.full_name}!`);

      navigate(dashboardPath(user));

      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return { success: false, error: error.response?.data?.message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post('/auth/register', userData);
      const { token, user } = res.data;

      setToken(token);
      setUser(user);
      setUnreachable(false);

      toast.success('Account created successfully!');
      navigate('/client/dashboard');

      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return { success: false, error: error.response?.data?.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    toast.success('Signed out');
    // FIXED: Always redirect to home page on logout
    navigate('/', { replace: true });
  };

  const updateProfile = async (data) => {
    try {
      await axios.put('/auth/profile', data);
      await fetchUser();
      toast.success('Profile updated');
      return { success: true };
    } catch (error) {
      toast.error('Failed to update profile');
      return { success: false };
    }
  };

  const value = {
    user,
    loading,
    unreachable,
    retry: fetchUser,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isTeamMember: user?.role === 'team_member',
    isClient: user?.role === 'client',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};