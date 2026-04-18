import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/dbConfig/dbConfig';
import RoleRequest from '@/models/RoleRequest';
import User from '@/models/User';
import { getSessionFromCookies } from '@/lib/auth/session';
import { io as ClientIO } from 'socket.io-client';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromCookies();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { action } = await req.json(); // "approve" or "reject"
    if (!['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await connectDB();
    const p = await params;
    const request = await RoleRequest.findById(p.id);

    if (!request) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    if (request.status !== 'pending') {
      return NextResponse.json({ error: 'Request is already resolved' }, { status: 400 });
    }

    request.status = action === 'approve' ? 'approved' : 'rejected';
    request.resolvedAt = new Date();
    request.resolvedBy = session.id;
    await request.save();

    if (action === 'approve') {
      const userToUpdate = await User.findById(request.user);
      if (userToUpdate) {
        userToUpdate.role = request.requestedRole;
        await userToUpdate.save();
        console.log(`[RoleRequest] Approved: ${userToUpdate.email} is now ${userToUpdate.role}`);

        // Emit real-time role promotion inside a safe block
        try {
          const host = req.headers.get('host') || 'localhost:3000';
          const proto = req.headers.get('x-forwarded-proto') || 'http';
          const socketUrl = `${proto}://${host}`;
          
          const socket = ClientIO(socketUrl, {
            path: '/ws',
            addTrailingSlash: false,
            reconnection: false
          });

          socket.on('connect', () => {
            socket.emit('internal_role_update', { 
              userId: userToUpdate._id.toString(), 
              newRole: userToUpdate.role 
            });
            // Brief delay before disconnect to ensure emission
            setTimeout(() => socket.disconnect(), 100);
          });

          socket.on('connect_error', (err) => {
            console.error('[RoleRequest] Socket connection error:', err.message);
          });
        } catch (socketErr) {
          console.error('[RoleRequest] Failed to emit socket event:', socketErr);
        }
      }
    }

    return NextResponse.json({ message: `Request successfully ${action}d` }, { status: 200 });
  } catch (err: any) {
    console.error('[RoleRequest API Error]:', err);
    return NextResponse.json({ error: err.message || 'Internal logic error' }, { status: 500 });
  }
}
