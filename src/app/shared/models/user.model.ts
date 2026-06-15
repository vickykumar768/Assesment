export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export enum UserRole {
  Admin = 'admin',
  User = 'user'
}

export interface AuthToken {
  token: string;
  expiresAt: number; // Unix timestamp
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
