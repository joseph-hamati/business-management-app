import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('AuthContext useEffect triggered. Current token:', token, 'Role:', role);
    const loadUser = async () => {
      if (token) {
        console.log('Token found in localStorage. Attempting to load user.');
        try {
          setUser({ id: 'someId', role: role }); // Placeholder user object
          console.log('User set from token. User:', { id: 'someId', role: role });
        } catch (err) {
          console.error('Failed to load user from token', err);
          logout();
        }
      } else {
        console.log('No token found in localStorage.');
        setUser(null);
        setRole(null);
      }
      setLoading(false);
      console.log('AuthContext loading set to false.');
    };

    loadUser();
  }, [token, role]);

  const login = async (email, password) => {
    setLoading(true);
    console.log('Login attempt started for:', email);
    try {
      const res = await api.post('/auth/login', { email, password });
      console.log('Login API successful. Response:', res.data);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      setToken(res.data.token);
      setRole(res.data.role);
      setUser({ id: 'someId', role: res.data.role }); // Placeholder user object
      console.log('AuthContext state updated for user:', { id: 'someId', role: res.data.role });
      if (res.data.role === 'admin') {
        console.log('Redirecting to /admin/dashboard');
        navigate('/admin/dashboard');
      } else {
        console.log('Redirecting to /employee/dashboard');
        navigate('/employee/dashboard');
      }
    } catch (err) {
      console.error('Login failed in AuthContext:', err.response?.data?.msg || err);
      throw err; // Re-throw to be handled by the component
    } finally {
      setLoading(false);
      console.log('Login process finished. Loading set to false.');
    }
  };

  const logout = () => {
    console.log('Logout initiated.');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setUser(null);
    console.log('AuthContext state cleared. Redirecting to /login.');
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
