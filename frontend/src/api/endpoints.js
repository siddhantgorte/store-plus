import { apiClient } from './client';

export const authApi = {
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  signup: (payload) => apiClient.post('/auth/signup', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  updatePassword: (payload) => apiClient.patch('/auth/password', payload).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => apiClient.get('/admin/dashboard').then((r) => r.data),
  getUsers: (params) => apiClient.get('/admin/users', { params }).then((r) => r.data),
  getUserDetails: (id) => apiClient.get(`/admin/users/${id}`).then((r) => r.data),
  createUser: (payload) => apiClient.post('/admin/users', payload).then((r) => r.data),
  getStores: (params) => apiClient.get('/admin/stores', { params }).then((r) => r.data),
  createStore: (payload) => apiClient.post('/admin/stores', payload).then((r) => r.data),
};

export const storeApi = {
  getStores: (params) => apiClient.get('/stores', { params }).then((r) => r.data),
  submitRating: (storeId, rating) =>
    apiClient.post(`/stores/${storeId}/rating`, { rating }).then((r) => r.data),
};

export const ownerApi = {
  getDashboard: (params) => apiClient.get('/owner/dashboard', { params }).then((r) => r.data),
};
