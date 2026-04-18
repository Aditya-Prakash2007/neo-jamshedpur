import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { connectDB } from '@/dbConfig/dbConfig';
import User from '@/models/User';
import { signSession, setSessionCookie } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role, sector } = await req.json();

    // Validate required fields
    if (!name || !email || !password || !role || !sector) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Only allow non-admin roles on self-registration
    if (!['citizen', 'employer', 'publisher'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role selected' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      sector: sector.trim(),
      provider: 'credentials',
      emailVerified: false,
    });

    const token = await signSession({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      sector: user.sector,
      avatarUrl: user.avatarUrl ?? null,
    });

    const response = NextResponse.json(
      {
        message: 'Account created successfully',
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 }
    );
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error('[Register Error]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
