import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import TradeOffer from '@/models/TradeOffer';
import TradeListing from '@/models/TradeListing';
import { getSessionFromCookies } from '@/lib/auth/session';
import { io as ClientIO } from 'socket.io-client';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const p = await params;
    await connectDB();
    const data = await req.json();

    const listing = await TradeListing.findById(p.id);
    if (!listing) return NextResponse.json({ error: 'Listing not found' }, { status: 404 });

    // Ensure not offering to oneself
    if (listing.listedBy.toString() === session.id) {
      return NextResponse.json({ error: 'Cannot offer on your own listing' }, { status: 400 });
    }

    const newOffer = await TradeOffer.create({
      listingId: p.id,
      fromUser: session.id,
      toUser: listing.listedBy,
      offerDetails: data.offerDetails,
      status: 'pending',
    });

    // Optionally emit a direct notification event to the specific buyer
    /* 
    const socket = ClientIO(`${req.headers.get('x-forwarded-proto') || 'http'}://${req.headers.get('host')}`, { path: '/socket.io/' });
    socket.emit('internal_notification', { userId: listing.listedBy, message: 'New offer received' });
    setTimeout(() => socket.disconnect(), 1000);
    */

    return NextResponse.json(newOffer, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
