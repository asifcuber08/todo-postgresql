import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const client = await pool.connect();
  try {
    let query = `
      SELECT f.*, t.title as todo_title, u.name as uploaded_by_name
      FROM files f
      LEFT JOIN todos t ON f.todo_id = t.id
      LEFT JOIN users u ON f.uploaded_by = u.id
    `;
    let params: any[] = [];

    if (user.role !== 'admin') {
      query += ' WHERE (t.created_by = $1 OR t.assigned_to = $1 OR f.uploaded_by = $1)';
      params = [user.id];
    }

    query += ' ORDER BY f.created_at DESC';

    const result = await client.query(query, params);
    return NextResponse.json({ files: result.rows });
  } catch (error) {
    console.error('Error fetching files:', error);
    return NextResponse.json(
      { error: 'Failed to fetch files' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
