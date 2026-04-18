import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import RoleRequest from '@/models/RoleRequest';
import User from '@/models/User';
import { getSessionFromCookies } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { requestedRole, message, files } = await req.json();

    if (!requestedRole || !message || !files) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    if (!['employer', 'publisher'].includes(requestedRole)) {
      return NextResponse.json({ error: 'Invalid role requested' }, { status: 400 });
    }

    await connectDB();
    
    // Check if already requested that role
    const existing = await RoleRequest.findOne({ user: session.id, requestedRole, status: 'pending' });
    if (existing) {
      return NextResponse.json({ error: 'You already have a pending request for this role.' }, { status: 400 });
    }

    const rr = await RoleRequest.create({
      user: session.id,
      requestedRole,
      message,
      files
    });

    return NextResponse.json({ message: 'Request submitted', request: rr }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const requests = await RoleRequest.find({ status: 'pending' })
      .populate('user', 'name email sector reputationScore')
      .sort({ createdAt: 1 });

    return NextResponse.json(requests, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
