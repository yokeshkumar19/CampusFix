export type UserRole = 'student' | 'admin';

export interface User {
  id: string; // Firebase UID
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  department?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  department?: string;
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  requiresVerification?: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
}
