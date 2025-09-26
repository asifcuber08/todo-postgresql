import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/database';
import { authMiddleware } from '@/lib/middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const client = await pool.connect();
  try {
    let query = 'SELECT * FROM todos WHERE id = $1';
    let queryParams = [params.id];

    if (user.role !== 'admin') {
      query += ' AND user_id = $2';
      queryParams.push(user.id);
    }

    const result = await client.query(query, queryParams);
    
    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ todo: result.rows[0] });
  } catch (error) {
    console.error('Error fetching todo:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todo' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
      let query = 'UPDATE todos SET title = $1, description = $2, priority = $3, status = $4, due_date = $5, updated_at = CURRENT_TIMESTAMP';
      let queryParams = [
        title,
        description || null,
        priority || 'medium',
        status || 'pending',
        due_date ? new Date(due_date) : null,
      ];

      if (attachments.length > 0) {
        query += ', attachments = $6';
        queryParams.push(attachments);
      }

      query += ` WHERE id = $${queryParams.length + 1}`;
      queryParams.push(params.id);

      if (user.role !== 'admin') {
        query += ` AND user_id = $${queryParams.length + 1}`;
        queryParams.push(user.id);
      }

      query += ' RETURNING *';

      const result = await client.query(query, queryParams);

      if (result.rows.length === 0) {
        return NextResponse.json(
          { error: 'Todo not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: 'Todo updated successfully',
        todo: result.rows[0],
      });
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json(
      { error: 'Failed to update todo' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;
  const { user } = authResult;

  const client = await pool.connect();
  try {
    let query = 'DELETE FROM todos WHERE id = $1';
    let queryParams = [params.id];

    if (user.role !== 'admin') {
      query += ' AND user_id = $2';
      queryParams.push(user.id);
    }

    query += ' RETURNING *';

    const result = await client.query(query, queryParams);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    // Delete associated files
    const todo = result.rows[0];
    if (todo.attachments && todo.attachments.length > 0) {
      const fs = require('fs');
      const path = require('path');
      
      todo.attachments.forEach((attachment: string) => {
        const filepath = path.join(process.cwd(), 'public', attachment);
        if (fs.existsSync(filepath)) {
          fs.unlinkSync(filepath);
        }
      });
    }

    return NextResponse.json({
      message: 'Todo deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { error: 'Failed to delete todo' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}