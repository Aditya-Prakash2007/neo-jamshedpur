// Session payload embedded in JWT cookie
export interface SessionPayload {
  id: string;
  email: string;
  name: string;
  role: 'citizen' | 'employer' | 'publisher' | 'admin';
  sector: string;
  avatarUrl?: string | null;
  phoneNumber?: string | null;
  isOnboarded: boolean;
}
