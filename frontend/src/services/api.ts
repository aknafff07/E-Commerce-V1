// src/services/api.ts
import axios from "axios"
import type { InternalAxiosRequestConfig } from "axios"

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Interceptor untuk menyisipkan token otomatis
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;