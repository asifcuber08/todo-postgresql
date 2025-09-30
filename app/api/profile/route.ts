import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT id, name, email, role, avatar, status, created_at, updated_at FROM users WHERE id = $1',
      [user.id]
    );
    
    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function PUT(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const formData = await request.formData();
    const name = formData.get('name') as string;
    const avatar = formData.get('avatar') as File;

    if (!name) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      );
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      let avatarPath = null;
      
      // Handle avatar upload
      if (avatar && avatar.size > 0) {
        const bytes = await avatar.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        const fs = require('fs');
        const path = require('path');
        const uploadDir = path.join(process.cwd(), 'public/uploads/avatars');
        
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filename = `avatar-${user.id}-${Date.now()}.${avatar.name.split('.').pop()}`;
        const filepath = path.join(uploadDir, filename);
        
        fs.writeFileSync(filepath, buffer);
        avatarPath = `/uploads/avatars/${filename}`;
      }

      const result = await client.query(
        'UPDATE users SET name = $1, avatar = COALESCE($2, avatar), updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, name, email, role, avatar, status, created_at, updated_at',
        [name, avatarPath, user.id]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        message: 'Profile updated successfully',
        user: result.rows[0],
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
