import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { adminMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await adminMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role, avatar, status, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    
    return NextResponse.json({ users: rows });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const authResult = await adminMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const { userId, status } = await request.json();

    if (!userId || !status) {
      return NextResponse.json(
        { error: 'User ID and status are required' },
        { status: 400 }
      );
    }

    if (!['active', 'disabled'].includes(status)) {
      return NextResponse.json(
        { error: 'Status must be either active or disabled' },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      'UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, name, email, role, avatar, status, created_at, updated_at',
      [status, userId]
    );

    if (!rows[0]) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'User status updated successfully',
      user: rows[0],
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    return NextResponse.json(
      { error: 'Failed to update user status' },
      { status: 500 }
    );
  }
}