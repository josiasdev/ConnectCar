export type UserRole = 'driver' | 'client';

export type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
  address?: string;
  vehicle?: string;
};

