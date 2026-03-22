/**
 * TypeScript interfaces for authentication and common types
 */

// User session interface (from NextAuth)
export interface User {
  id: string;
  email?: string;
  name?: string;
}

export interface Session {
  user: User;
  accessToken?: string;
  expires: string;
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  error: string;
  message?: string;
  detail?: string;
}

// Common UI types
export interface LoadingState {
  isLoading: boolean;
  error?: string;
}

export interface CareerRole {
  id: string;
  title: string;
  description: string;
  skills: string[];
  industry: string;
}

// Environment configuration
export interface Config {
  apiUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}