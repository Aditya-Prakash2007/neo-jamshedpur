'use client';

import { useAuth } from '@/context/AuthContext';
import type { ReactNode } from 'react';

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (!user || !allowedRoles.includes(user.role)) return <>{fallback}</>;

  return <>{children}</>;
}
