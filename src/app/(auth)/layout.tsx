import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Neo Jamshedpur — Sign In',
  description: 'Access your Neo Jamshedpur account',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
