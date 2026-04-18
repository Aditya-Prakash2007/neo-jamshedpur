import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import Job from '@/models/Job';
import Application from '@/models/Application';
import { getSessionFromCookies } from '@/lib/auth/session';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromCookies();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const p = await params;
    await connectDB();
    
    const job = await Job.findById(p.id);
    if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 });

    if (job.status !== 'posted') {
      return NextResponse.json({ error: 'Job is no longer open for applications' }, { status: 400 });
    }

    if (job.postedBy.toString() === session.id) {
      return NextResponse.json({ error: 'You cannot apply to your own job' }, { status: 400 });
    }

    const data = await req.json();

    // Check if completely duplicate application
    const existingApp = await Application.findOne({ jobId: p.id, applicantId: session.id });
    if (existingApp) {
      return NextResponse.json({ error: 'You have already applied to this job' }, { status: 400 });
    }

    const newApp = await Application.create({
      jobId: p.id,
      applicantId: session.id,
      message: data.message || '',
      status: 'pending',
    });

    // Add applicant reference to the Job itself
    job.applicants.push(newApp._id);
    await job.save();

    return NextResponse.json(newApp, { status: 201 });
  } catch (err: any) {
    if (err.code === 11000) {
      return NextResponse.json({ error: 'Application already exists (duplicate key)' }, { status: 400 });
    }
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
