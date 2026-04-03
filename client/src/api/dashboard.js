import api from './axios';

export const getSummary = (params) => api.get('/dashboard/summary', { params });
export const getCategories = (params) => api.get('/dashboard/categories', { params });
export const getTrends = (params) => api.get('/dashboard/trends', { params });
export const getRecent = (params) => api.get('/dashboard/recent', { params });
