import axios from 'axios';
export const api=axios.create({baseURL:'http://localhost:3001'});
export const getProducts=()=>api.get('/products');
export const getOrders=()=>api.get('/orders');
