'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sidebar } from '@/components/ui/sidebar';
import { TodoForm } from '@/components/ui/todo-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Edit, Trash2, Calendar, Paperclip } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { getUserFromToken } from '@/lib/auth';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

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
}

export default function TodosPage() {
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      if (!token) {
        window.location.href = '/auth/login';
        return;
      }

      const userData = await getUserFromToken(token);
      if (!userData) {
        window.location.href = '/auth/login';
        return;
      }

      setUser(userData);

      const response = await fetch('/api/todos', {
        headers: {
          'Cookie': `auth-token=${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTodos(data.todos);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description || '');
      formData.append('priority', data.priority);
      formData.append('status', data.status);
      
      if (data.due_date) {
        formData.append('due_date', data.due_date.toISOString());
      }

      if (data.attachments) {
        data.attachments.forEach((file: File) => {
          formData.append('attachments', file);
        });
      }

      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const url = editingTodo ? `/api/todos/${editingTodo.id}` : '/api/todos';
      const method = editingTodo ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Cookie': `auth-token=${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        toast.success(editingTodo ? 'Todo updated successfully' : 'Todo created successfully');
        setShowForm(false);
        setEditingTodo(null);
        await loadData();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to save todo');
      }
    } catch (error) {
      console.error('Error saving todo:', error);
      toast.error('Failed to save todo');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingTodo) return;

    try {
      const token = document.cookie
        .split('; ')
        .find(row => row.startsWith('auth-token='))
        ?.split('=')[1];

      const response = await fetch(`/api/todos/${deletingTodo.id}`, {
        method: 'DELETE',
        headers: {
          'Cookie': `auth-token=${token}`,
        },
      });

      if (response.ok) {
        toast.success('Todo deleted successfully');
        setDeletingTodo(null);
        await loadData();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete todo');
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
      toast.error('Failed to delete todo');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 hover:bg-red-100';
      case 'medium': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100';
      case 'low': return 'bg-green-100 text-green-800 hover:bg-green-100';
      default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 hover:bg-green-100';
      case 'in_progress': return 'bg-blue-100 text-blue-800 hover:bg-blue-100';
      case 'pending': return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
      default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100';
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar user={user} />
      
      <main className="flex-1 p-8 md:p-6 md:ml-0 ml-0 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="md:mt-0 mt-16 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Todos</h1>
              <p className="text-gray-600 mt-2">
                Manage your tasks and stay organized
              </p>
            </div>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Todo
            </Button>
          </div>

          {/* Todos Grid */}
          {todos.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-center">
                  <div className="h-24 w-24 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                    <Plus className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No todos yet</h3>
                  <p className="text-gray-600 mb-4">Get started by creating your first todo</p>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Todo
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {todos.map((todo) => (
                <Card key={todo.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg line-clamp-2">{todo.title}</CardTitle>
                      <div className="flex space-x-1 ml-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingTodo(todo);
                            setShowForm(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeletingTodo(todo)}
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
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Todo Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingTodo ? 'Edit Todo' : 'Create New Todo'}
            </DialogTitle>
            <DialogDescription>
              {editingTodo 
                ? 'Update your todo details below.' 
                : 'Fill in the details to create a new todo.'
              }
            </DialogDescription>
          </DialogHeader>
          <TodoForm
            todo={editingTodo}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingTodo(null);
            }}
            isLoading={submitting}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingTodo} onOpenChange={() => setDeletingTodo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the todo
              "{deletingTodo?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}