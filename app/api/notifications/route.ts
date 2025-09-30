import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const { rows } = await pool.query(
      `SELECT n.*, t.title as todo_title
       FROM notifications n
       LEFT JOIN todos t ON n.todo_id = t.id
       WHERE n.user_id = $1
       ORDER BY n.created_at DESC`,
      [user.id]
    );
    
    return NextResponse.json({ notifications: rows });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const { notificationId, read } = await request.json();

    if (!notificationId || typeof read !== 'boolean') {
      return NextResponse.json(
        { error: 'Notification ID and read status are required' },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      'UPDATE notifications SET read = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [read, notificationId, user.id]
    );

    if (!rows[0]) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Notification updated successfully',
      notification: rows[0],
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}
