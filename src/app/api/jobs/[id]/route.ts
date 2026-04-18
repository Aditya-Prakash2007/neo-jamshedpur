import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import Job from '@/models/Job';
import Application from '@/models/Application';
import { getSessionFromCookies } from '@/lib/auth/session';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const p = await params;
    await connectDB();
    const session = await getSessionFromCookies();

    // Fetch the job
    const job = await Job.findById(p.id).populate('postedBy', 'name avatarUrl sector reputationScore');
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    const responseData: any = { job };

    // If the person reading this is the job owner, fetch applicants
    if (session && job.postedBy._id.toString() === session.id) {
      const applicants = await Application.find({ jobId: p.id }).populate('applicantId', 'name avatarUrl sector reputationScore');
      responseData.applicants = applicants;
    }

    return NextResponse.json(responseData);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const p = await params;
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const job = await Job.findById(p.id);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    if (job.postedBy.toString() !== session.id && session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = await req.json();
    
    if (data.status) job.status = data.status;
    if (data.title) job.title = data.title;
    if (data.description) job.description = data.description;
    // ...other updates can be added here
    
    if (data.status === 'completed' || data.status === 'verified') {
      job.completedAt = new Date();
    }

    await job.save();

    return NextResponse.json(job);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const p = await params;
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectDB();
    const job = await Job.findById(p.id);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    if (job.postedBy.toString() !== session.id && session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    job.status = 'cancelled';
    job.deletedAt = new Date();
    await job.save();

    return NextResponse.json({ message: 'Job strictly cancelled' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
