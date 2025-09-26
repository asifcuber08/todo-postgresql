import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const client = await pool.connect();
  try {
    let query = 'SELECT * FROM todos';
    let params: any[] = [];

    if (user.role !== 'admin') {
      query += ' WHERE user_id = $1';
      params = [user.id];
    }

    query += ' ORDER BY created_at DESC';

    const result = await client.query(query, params);
    return NextResponse.json({ todos: result.rows });
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todos' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function POST(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  try {
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const priority = formData.get('priority') as string;
    const status = formData.get('status') as string;
    const due_date = formData.get('due_date') as string;
    const files = formData.getAll('attachments') as File[];

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Handle file uploads
    const attachments: string[] = [];
    for (const file of files) {
      if (file instanceof File && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Create upload directory if it doesn't exist
        const fs = require('fs');
        const path = require('path');
        const uploadDir = path.join(process.cwd(), 'public/uploads');
        
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const filename = `${Date.now()}-${file.name}`;
        const filepath = path.join(uploadDir, filename);
        
        fs.writeFileSync(filepath, buffer);
        attachments.push(`/uploads/${filename}`);
      }
    }

    const client = await pool.connect();
    try {
      const result = await client.query(
        'INSERT INTO todos (title, description, priority, status, due_date, user_id, attachments) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
        [
          title,
          description || null,
          priority || 'medium',
          status || 'pending',
          due_date ? new Date(due_date) : null,
          user.id,
          attachments,
        ]
      );

      return NextResponse.json({
        message: 'Todo created successfully',
        todo: result.rows[0],
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { error: 'Failed to create todo' },
      { status: 500 }
    );
  }
}