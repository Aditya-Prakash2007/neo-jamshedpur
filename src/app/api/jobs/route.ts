import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import Job from '@/models/Job';
import { getSessionFromCookies } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    
    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get('q');
    const category = searchParams.get('category');
    const isRemote = searchParams.get('remote');
    const status = searchParams.get('status') || 'posted';

    const query: any = { status };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) {
      query.category = category;
    }
    if (isRemote === 'true') {
      query.isRemote = true;
    }

    const sortConfig: any = search ? { score: { $meta: 'textScore' } } : { createdAt: -1 };

    const jobs = await Job.find(query)
      .sort(sortConfig)
      .populate('postedBy', 'name avatarUrl sector reputationScore')
      .limit(50);

    return NextResponse.json(jobs);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const data = await req.json();

    const newJob = await Job.create({
      title: data.title,
      description: data.description,
      category: data.category,
      skills: data.skills || [],
      budget: Number(data.budget),
      deadline: data.deadline,
      location: data.location || session.sector || 'City Center',
      isRemote: Boolean(data.isRemote),
      postedBy: session.id,
      status: 'posted',
    });

    return NextResponse.json(newJob, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
