import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import PulseItem from '@/models/PulseItem';
import { getSessionFromCookies } from '@/lib/auth/session';
import { io as ClientIO } from 'socket.io-client';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const searchParams = req.nextUrl.searchParams;
    const filterType = searchParams.get('type');

    const query: any = { status: 'published', isActive: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] };
    if (filterType) query.type = filterType;

    const posts = await PulseItem.find(query)
      .populate('author', 'name avatarUrl role')
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json(posts);
  } catch (err: any) {
    console.error('[API Pulse Error]:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const data = await req.json();

    // Standard citizens can only post 'social' or 'news' (pending moderation). Admins can post 'alert'.
    let postType = data.type || 'social';
    if (postType === 'alert' && session.role !== 'admin') {
      postType = 'news';
    }

    const priority = postType === 'alert' ? 'critical' : 'normal';

    const newItem = await PulseItem.create({
      type: postType,
      title: data.title,
      content: data.content,
      author: session.id,
      priority,
      status: 'published',
      tags: data.tags || [],
    });

    const populated = await PulseItem.findById(newItem._id).populate('author', 'name avatarUrl role');

    // Emit socket event to notify all connected clients
    const socket = ClientIO(`${req.headers.get('x-forwarded-proto') || 'http'}://${req.headers.get('host')}`, { path: '/socket.io/', addTrailingSlash: false });
    socket.emit('internal_pulse_update', populated);
    setTimeout(() => socket.disconnect(), 1000);

    return NextResponse.json(populated, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
