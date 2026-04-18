import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import Job from '@/models/Job';
import TradeListing from '@/models/TradeListing';
import PulseItem from '@/models/PulseItem';

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get('q');
    if (!q) return NextResponse.json([]);

    await connectDB();

    // Query all three schemas using their text indexes simultaneously
    const [jobs, trades, pulses] = await Promise.all([
      Job.find({ $text: { $search: q } }, { score: { $meta: 'textScore' } })
         .sort({ score: { $meta: 'textScore' } })
         .limit(5)
         .populate('postedBy', 'name'),
         
      TradeListing.find({ $text: { $search: q }, status: 'active' }, { score: { $meta: 'textScore' } })
         .sort({ score: { $meta: 'textScore' } })
         .limit(5)
         .populate('listedBy', 'name'),
         
      PulseItem.find({ $text: { $search: q }, status: 'published' }, { score: { $meta: 'textScore' } })
         .sort({ score: { $meta: 'textScore' } })
         .limit(5)
         .populate('author', 'name'),
    ]);

    // Shape the output uniformly for the frontend search
    const results = [
      ...jobs.map(j => ({ _id: j._id, type: 'job', title: j.title, subtitle: `₹${j.budget}`, author: j.postedBy?.name, link: `/dashboard/jobs/${j._id}` })),
      ...trades.map(t => ({ _id: t._id, type: 'trade', title: t.title, subtitle: `₹${t.price}`, author: t.listedBy?.name, link: `/dashboard/trade` })),
      ...pulses.map(p => ({ _id: p._id, type: 'pulse', title: p.title, subtitle: p.priority.toUpperCase(), author: p.author?.name, link: `/dashboard/pulse` }))
    ];

    return NextResponse.json(results);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
