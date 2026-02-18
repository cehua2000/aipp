import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const authApi = {
  login: (data: { username: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { username: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
};

export const modelsApi = {
  getAll: (params?: { provider?: string; status?: string; search?: string }) =>
    api.get('/models', { params }),
  getActive: () => api.get('/models/active'),
  getProviders: () => api.get('/models/providers'),
  getOne: (id: string) => api.get(`/models/${id}`),
  create: (data: any) => api.post('/models', data),
  update: (id: string, data: any) => api.put(`/models/${id}`, data),
  delete: (id: string) => api.delete(`/models/${id}`),
  checkHealth: (id: string) => api.get(`/models/${id}/health`),
};

export const apiKeysApi = {
  getAll: (params?: { search?: string; status?: string }) =>
    api.get('/api-keys', { params }),
  getOne: (id: string) => api.get(`/api-keys/${id}`),
  getStats: (id: string) => api.get(`/api-keys/${id}/stats`),
  create: (data: { name: string; permissions?: string; expiresAt?: string }) =>
    api.post('/api-keys', data),
  update: (id: string, data: any) => api.put(`/api-keys/${id}`, data),
  delete: (id: string) => api.delete(`/api-keys/${id}`),
};

export const chatApi = {
  send: (data: {
    model: string;
    messages: { role: string; content: string }[];
    conversationId?: string;
    temperature?: number;
    maxTokens?: number;
  }) => api.post('/chat/completions', data),
};

export const conversationsApi = {
  getAll: (params?: { search?: string; page?: number; pageSize?: number }) =>
    api.get('/conversations', { params }),
  getOne: (id: string) => api.get(`/conversations/${id}`),
  getStats: () => api.get('/conversations/stats'),
  update: (id: string, data: { title?: string }) =>
    api.put(`/conversations/${id}`, data),
  delete: (id: string) => api.delete(`/conversations/${id}`),
};

export const usersApi = {
  getAll: (params?: { search?: string; page?: number; pageSize?: number }) =>
    api.get('/users', { params }),
  getOne: (id: string) => api.get(`/users/${id}`),
  create: (data: {
    username: string;
    email: string;
    password: string;
    roles?: string[];
  }) => api.post('/users', data),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
  assignRoles: (id: string, roleIds: string[]) =>
    api.post(`/users/${id}/roles`, { roleIds }),
};
