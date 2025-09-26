import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { adminMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await adminMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;

  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    
    return NextResponse.json({ users: result.rows });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}