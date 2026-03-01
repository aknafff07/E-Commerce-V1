// src/types/auth.ts

export interface User {
  id: string;
  name: string;
  email: string;
  role: string; // 'admin' | 'customer'
}

export interface AuthResponse {
  message: string;
  token: string;
  data: User;
}