import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import User from '@/models/User';
import { getSessionFromCookies, signSession, setSessionCookie } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { name, phoneNumber, sector } = await req.json();

    if (!name || !phoneNumber || !sector) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(session.id);
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    user.name = name.trim();
    user.phoneNumber = phoneNumber.trim();
    user.sector = sector.trim();
    user.isOnboarded = true;
    await user.save();

    // Re-sign session with updated details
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

    const response = NextResponse.json({ message: 'Onboarding complete', user }, { status: 200 });
    setSessionCookie(response, token);
    return response;

  } catch (err: any) {
    if (err.code === 11000 && err.keyPattern && err.keyPattern.phoneNumber) {
       return NextResponse.json({ error: 'This phone number is already registered to another account.' }, { status: 400 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
