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

  try {
    let query = `
      SELECT t.*, 
             creator.name as created_by_name, 
             assignee.name as assigned_to_name
      FROM todos t
      LEFT JOIN users creator ON t.created_by = creator.id
      LEFT JOIN users assignee ON t.assigned_to = assignee.id
      WHERE t.id = $1
    `;
    const queryParams: any[] = [params.id];

    if (user.role !== 'admin') {
      query += ' AND (t.created_by = $2 OR t.assigned_to = $2)';
      queryParams.push(user.id);
    }

    const { rows } = await pool.query(query, queryParams);
    const result = rows[0];
    
    if (!result) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ todo: result });
  } catch (error) {
    console.error('Error fetching todo:', error);
    return NextResponse.json(
      { error: 'Failed to fetch todo' },
      { status: 500 }
    );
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
    const assigned_to = formData.get('assigned_to') as string;
    const files = formData.getAll('attachments') as File[];

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    try {
      // Get current todo to check permissions and get existing attachments
      const currentRes = await pool.query(
        'SELECT * FROM todos WHERE id = $1 AND (created_by = $2 OR assigned_to = $2)',
        [params.id, user.id]
      );
      const currentTodo = currentRes.rows[0] as any;

      if (!currentTodo) {
        return NextResponse.json(
          { error: 'Todo not found' },
          { status: 404 }
        );
      }

      const existingAttachments = Array.isArray(currentTodo.attachments)
        ? currentTodo.attachments
        : (currentTodo.attachments ? JSON.parse(currentTodo.attachments) : []);

      // Handle file uploads
      const newAttachments: string[] = [];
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
          const fileUrl = `/uploads/${filename}`;
          newAttachments.push(fileUrl);

          // Create file record
          await pool.query(
            'INSERT INTO files (filename, original_name, file_path, file_size, mime_type, todo_id, uploaded_by) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [filename, file.name, filepath, file.size, file.type, params.id, user.id]
          );
        }
      }

      const allAttachments = [...existingAttachments, ...newAttachments];

      // Update todo
      const updateRes = await pool.query(
        'UPDATE todos SET title = $1, description = $2, priority = $3, status = $4, due_date = $5, assigned_to = $6, attachments = $7, updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
        [
          title,
          description || null,
          priority || 'medium',
          status || 'pending',
          due_date ? new Date(due_date).toISOString() : null,
          assigned_to ? parseInt(assigned_to) : currentTodo.assigned_to,
          allAttachments,
          params.id,
        ]
      );
      const result = updateRes.rows[0];

      // Create notification if assigned to someone else
      if (assigned_to && parseInt(assigned_to) !== user.id) {
        await pool.query(
          'INSERT INTO notifications (user_id, todo_id, type, message) VALUES ($1, $2, $3, $4)',
          [parseInt(assigned_to), params.id, 'assignment', `You have been assigned a todo: "${title}"`]
        );
      }

      return NextResponse.json({
        message: 'Todo updated successfully',
        todo: result,
      });
    } catch (error) {
      throw error;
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

  try {
    // Check if user can delete this todo
    let query = 'SELECT * FROM todos WHERE id = $1';
    const queryParams: any[] = [params.id];

    if (user.role !== 'admin') {
      query += ' AND (created_by = $2 OR assigned_to = $2)';
      queryParams.push(user.id);
    }

    const todoRes = await pool.query(query, queryParams);
    const todo = todoRes.rows[0];

    if (!todo) {
      return NextResponse.json(
        { error: 'Todo not found' },
        { status: 404 }
      );
    }

    // Delete associated files from database and filesystem
    const filesResult = await pool.query(
      'SELECT * FROM files WHERE todo_id = $1',
      [params.id]
    );

    const fs = require('fs');
    const path = require('path');
    
    for (const file of filesResult.rows) {
      if (fs.existsSync(file.file_path)) {
        fs.unlinkSync(file.file_path);
      }
    }

    // Delete file records
    await pool.query('DELETE FROM files WHERE todo_id = $1', [params.id]);

    // Delete notifications
    await pool.query('DELETE FROM notifications WHERE todo_id = $1', [params.id]);

    // Delete todo
    await pool.query('DELETE FROM todos WHERE id = $1', [params.id]);

    return NextResponse.json({
      message: 'Todo deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { error: 'Failed to delete todo' },
      { status: 500 }
    );
  }
}