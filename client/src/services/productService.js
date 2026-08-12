import api from './axios';

export const getProducts = async () => api.get('/products');
export const createProduct = async (payload) => api.post('/products', payload);
