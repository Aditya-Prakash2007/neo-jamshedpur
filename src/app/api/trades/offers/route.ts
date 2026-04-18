import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import TradeOffer from '@/models/TradeOffer';
import { getSessionFromCookies } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    
    // Get offers where the user is the seller (toUser)
    const incomingOffers = await TradeOffer.find({ toUser: session.id })
      .populate('listingId', 'title price images')
      .populate('fromUser', 'name email sector')
      .sort({ createdAt: -1 });

    // Get offers where the user is the buyer (fromUser)
    const outgoingOffers = await TradeOffer.find({ fromUser: session.id })
      .populate('listingId', 'title price images')
      .populate('toUser', 'name email sector')
      .sort({ createdAt: -1 });

    return NextResponse.json({ incoming: incomingOffers, outgoing: outgoingOffers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
