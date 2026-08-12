import api from './axios';

export const login = async (payload) => api.post('/auth/login', payload);
export const register = async (payload) => api.post('/auth/register', payload);
export const getProfile = async () => api.get('/auth/profile');
