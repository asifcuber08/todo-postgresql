'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Calendar, Paperclip, GripVertical } from 'lucide-react';
import { format } from 'date-fns';

interface Todo {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  attachments: string[];
  created_at: string;
  updated_at: string;
  created_by_name?: string;
  assigned_to_name?: string;
  assigned_to?: number;
}

interface DraggableTodoProps {
  todo: Todo;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  getPriorityColor: (priority: string) => string;
  getStatusColor: (status: string) => string;
}

export function DraggableTodo({ 
  todo, 
  onEdit, 
  onDelete, 
  getPriorityColor, 
  getStatusColor 
}: DraggableTodoProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-start space-x-2 flex-1">
              <div
                {...listeners}
                className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
              >
                <GripVertical className="h-4 w-4 text-gray-400" />
              </div>
              <CardTitle className="text-lg line-clamp-2 flex-1">{todo.title}</CardTitle>
            </div>
            <div className="flex space-x-1 ml-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(todo)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(todo)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {todo.description && (
            <CardDescription className="line-clamp-3">
              {todo.description}
            </CardDescription>
          )}
          
          <div className="flex flex-wrap gap-2">
            <Badge className={getPriorityColor(todo.priority)}>
              {todo.priority}
            </Badge>
            <Badge className={getStatusColor(todo.status)}>
              {todo.status.replace('_', ' ')}
            </Badge>
          </div>

          {todo.due_date && (
            <div className="flex items-center text-sm text-gray-600">
              <Calendar className="h-4 w-4 mr-1" />
              Due: {format(new Date(todo.due_date), 'MMM d, yyyy')}
            </div>
          )}

          {todo.assigned_to_name && (
            <div className="flex items-center text-sm text-gray-600">
              <span className="font-medium">Assigned to:</span>
              <span className="ml-1">{todo.assigned_to_name}</span>
            </div>
          )}

          {todo.created_by_name && todo.created_by_name !== todo.assigned_to_name && (
            <div className="flex items-center text-sm text-gray-600">
              <span className="font-medium">Created by:</span>
              <span className="ml-1">{todo.created_by_name}</span>
            </div>
          )}

          {todo.attachments && todo.attachments.length > 0 && (
            <div className="flex items-center text-sm text-gray-600">
              <Paperclip className="h-4 w-4 mr-1" />
              {todo.attachments.length} attachment{todo.attachments.length > 1 ? 's' : ''}
            </div>
          )}

          <div className="text-xs text-gray-500 pt-2 border-t">
            Created: {format(new Date(todo.created_at), 'MMM d, yyyy')}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
