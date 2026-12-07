import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.DEV
    ? 'http://localhost:3001'
    : 'https://pradeep-enterprises-project-5.onrender.com'
});

export const getProducts = () => api.get('/products');
export const getOrders = () => api.get('/orders');
