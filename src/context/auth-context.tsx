

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const protectedRoutes = [
    '/',
    '/bookings',
    '/explore',
    '/logistics',
    '/notifications',
    '/profile',
    '/settings',
    '/support',
    '/tickets',
    '/tracking',
    '/carbon',
    '/location',
];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const isProtectedRoute = protectedRoutes.includes(pathname);

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else if (isProtectedRoute) {
        router.push('/login');
    }
    setLoading(false);
  }, [pathname, router]);

  const login = (email: string) => {
    const mockUser = { name: 'Demo User', email };
    localStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
    router.push('/');
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    router.push('/login');
  };

  const value = { user, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
