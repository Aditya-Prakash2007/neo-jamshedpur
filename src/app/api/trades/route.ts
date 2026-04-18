import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import TradeListing from '@/models/TradeListing';
import { getSessionFromCookies } from '@/lib/auth/session';
import { io as ClientIO } from 'socket.io-client';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const trades = await TradeListing.find({ status: 'active' })
      .populate('listedBy', 'name avatarUrl sector reputationScore')
      .sort({ createdAt: -1 });

    return NextResponse.json(trades);
  } catch (err: any) {
    console.error('[API Trades GET Error]:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const data = await req.json();

    const newListing = await TradeListing.create({
      title: data.title,
      description: data.description,
      listedBy: session.id,
      images: data.images || [],
      price: Number(data.price),
      category: data.category,
      condition: data.condition,
      location: session.sector || 'Central',
      status: 'active'
    });

    const populated = await TradeListing.findById(newListing._id).populate('listedBy', 'name avatarUrl sector reputationScore');

    // Emit socket event to notify other clients of new trade using a temporary connection
    const socket = ClientIO(`${req.headers.get('x-forwarded-proto') || 'http'}://${req.headers.get('host')}`, {
      path: '/ws',
      addTrailingSlash: false
    });
    
    socket.emit('internal_trade_update', populated);
    setTimeout(() => socket.disconnect(), 100);

    return NextResponse.json(populated, { status: 201 });
  } catch (err: any) {
    console.error('[API Trades POST Error]:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
