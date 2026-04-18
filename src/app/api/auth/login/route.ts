import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/dbConfig/dbConfig';
import User from '@/models/User';
import { signSession, setSessionCookie } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Hardcoded Admin Access
    if (email.toLowerCase() === 'admin@neo.jsr' && password === 'admin777') {
      const token = await signSession({
        id: '000000000000000000000777',
        email: 'admin@neo.jsr',
        name: 'Neo JSR Administrator',
        role: 'admin',
        sector: 'Central Hub',
        avatarUrl: null,
        phoneNumber: '0000000000',
        isOnboarded: true,
      });

      const response = NextResponse.json(
        { message: 'Admin login override successful', user: { id: '000000000000000000000777', name: 'Admin', role: 'admin', isOnboarded: true } },
        { status: 200 }
      );
      setSessionCookie(response, token);
      return response;
    }

    await connectDB();

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      isActive: true,
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = await signSession({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      sector: user.sector,
      avatarUrl: user.avatarUrl ?? null,
      phoneNumber: user.phoneNumber,
      isOnboarded: user.isOnboarded,
    });

    const response = NextResponse.json(
      { 
        message: 'Login successful', 
        user: { id: user._id, name: user.name, role: user.role, isOnboarded: user.isOnboarded } 
      },
      { status: 200 }
    );
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error('[Login Error]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
