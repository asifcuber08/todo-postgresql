import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const { searchParams } = new URL(request.url);
  const filter = searchParams.get('filter') || 'all';

  try {
    let query = `
      SELECT t.*, 
             creator.name as created_by_name, 
             assignee.name as assigned_to_name
      FROM todos t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users assignee ON t.assigned_to = assignee.id
    `;
    const params: any[] = [];

    if (user.role !== 'admin') {
      if (filter === 'assigned_to_me') {
        query += ' WHERE t.assigned_to = $1';
        params.push(user.id);
      } else if (filter === 'created_by_me') {
        query += ' WHERE t.created_by = $1';
        params.push(user.id);
      } else {
        query += ' WHERE (t.created_by = $1 OR t.assigned_to = $1)';
        params.push(user.id);
      }
    }

    query += ' ORDER BY t.created_at DESC';

    const { rows } = await pool.query(query, params);
    return NextResponse.json({ todos: rows });
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todos' },
      { status: 500 }
    );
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
    const assigned_to = formData.get('assigned_to') as string;
    const files = formData.getAll('attachments') as File[];

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    // Create todo
    const insertRes = await pool.query(
      `INSERT INTO todos (title, description, priority, status, due_date, created_by, assigned_to)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, title, description, priority, status, due_date, created_by, assigned_to, created_at, updated_at`,
      [
        title,
        description || null,
        priority || 'medium',
        status || 'pending',
        due_date ? new Date(due_date).toISOString() : null,
        user.id,
        assigned_to ? parseInt(assigned_to) : user.id,
      ]
    );
    const todo = insertRes.rows[0];

    // Handle file uploads and create file records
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
        const fileUrl = `/uploads/${filename}`;
        attachments.push(fileUrl);

        // Create file record
        await pool.query(
          `INSERT INTO files (filename, original_name, file_path, file_size, mime_type, todo_id, uploaded_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [filename, file.name, filepath, file.size, file.type, todo.id, user.id]
        );
      }
    }

    // Update todo with attachments (text[])
    await pool.query('UPDATE todos SET attachments = $1 WHERE id = $2', [attachments, todo.id]);

    // Create notification if assigned to someone else
    if (assigned_to && parseInt(assigned_to) !== user.id) {
      await pool.query(
        `INSERT INTO notifications (user_id, todo_id, type, message)
         VALUES ($1, $2, $3, $4)`,
        [parseInt(assigned_to), todo.id, 'assignment', `You have been assigned a new todo: "${title}"`]
      );
    }

    return NextResponse.json({
      message: 'Todo created successfully',
      todo: { ...todo, attachments },
    });
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { error: 'Failed to create todo' },
      { status: 500 }
    );
  }
}