import api from './axios';

export const getChildren = async () => api.get('/children');
export const createChild = async (payload) => api.post('/children', payload);
