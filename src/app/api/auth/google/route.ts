import { NextRequest, NextResponse } from 'next/server';
import { getGoogleOAuthURL, exchangeGoogleCode, getGoogleUserInfo } from '@/lib/auth/google';
import { connectDB } from '@/dbConfig/dbConfig';
import User from '@/models/User';
import { signSession, setSessionCookie } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  // Google returned an error (e.g. user denied)
  if (error) {
    return NextResponse.redirect(`${baseUrl}/login?error=access_denied`);
  }

  // No code → initiate OAuth flow
  if (!code) {
    const url = getGoogleOAuthURL();
    return NextResponse.redirect(url);
  }

  // Has code → handle callback
  try {
    await connectDB();

    const tokens = await exchangeGoogleCode(code);
    if (!tokens.access_token) {
      return NextResponse.redirect(`${baseUrl}/login?error=no_token`);
    }

    const googleUser = await getGoogleUserInfo(tokens.access_token);

    // Upsert user: find by googleId or email
    let user = await User.findOne({
      $or: [{ googleId: googleUser.id }, { email: googleUser.email.toLowerCase() }],
    });

    if (user) {
      user.googleId = googleUser.id;
      user.avatarUrl = googleUser.picture;
      user.emailVerified = googleUser.verified_email;
      user.lastLoginAt = new Date();
      user.provider = 'google';
      await user.save();
    } else {
      user = await User.create({
        name: googleUser.name,
        email: googleUser.email.toLowerCase(),
        googleId: googleUser.id,
        avatarUrl: googleUser.picture,
        emailVerified: googleUser.verified_email,
        provider: 'google',
        role: 'citizen',
        sector: 'general',
        lastLoginAt: new Date(),
      });
    }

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

    const isComplete = user.isOnboarded;
    const response = NextResponse.redirect(`${baseUrl}${isComplete ? '/dashboard' : '/dashboard/onboarding'}`);
    setSessionCookie(response, token);
    return response;
  } catch (err) {
    console.error('[Google OAuth Error]', err);
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_failed`);
  }
}
