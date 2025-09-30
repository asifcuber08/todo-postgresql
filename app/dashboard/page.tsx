// app/dashboard/todos/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sidebar } from '@/components/ui/sidebar';
import { CheckSquare, Clock, AlertCircle, TrendingUp, FileText } from 'lucide-react';
import { Notifications } from '@/components/ui/notifications';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface Stats {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
  overdue: number;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    pending: 0,
    in_progress: 0,
    completed: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUserAndStats = async () => {
      try {
        // Fetch user data using server cookie
        const meRes = await fetch('/api/auth/me', { cache: 'no-store' });

        if (!meRes.ok) {
          window.location.href = '/auth/login';
          return;
        }

        const me = await meRes.json();
        const userData = me.user;
        setUser(userData);

        // Fetch todos stats
        const response = await fetch('/api/todos');

        if (response.ok) {
          const data = await response.json();
          const todos = data.todos;

          const newStats = {
            total: todos.length,
            pending: todos.filter((t: any) => t.status === 'pending').length,
            in_progress: todos.filter((t: any) => t.status === 'in_progress').length,
            completed: todos.filter((t: any) => t.status === 'completed').length,
            overdue: todos.filter(
              (t: any) =>
                t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
            ).length,
          };

          setStats(newStats);
        } else {
          console.error('Failed to fetch todos:', response.status);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserAndStats();
  }, []);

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

      <main className="flex-1 p-8 md:p-6 md:ml-0 ml-0">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="md:mt-0 mt-16">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user.name}!
            </h1>
            <p className="text-gray-600 mt-2">Here&apos;s an overview of your todo activity</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Todos</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
                <p className="text-xs text-muted-foreground">All your todos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <p className="text-xs text-muted-foreground">Not started yet</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.in_progress}</div>
                <p className="text-xs text-muted-foreground">Currently working</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <CheckSquare className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                <p className="text-xs text-muted-foreground">Successfully done</p>
              </CardContent>
            </Card>
          </div>

          {/* Overdue Alert */}
          {stats.overdue > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  Overdue Todos
                </CardTitle>
                <CardDescription className="text-red-600">
                  You have {stats.overdue} overdue todo{stats.overdue > 1 ? 's' : ''} that need
                  attention.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => (window.location.href = '/dashboard/todos')}
            >
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckSquare className="h-5 w-5 mr-2 text-primary" />
                  Manage Todos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>View, create, and edit your todos</CardDescription>
              </CardContent>
            </Card>
            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => (window.location.href = '/dashboard/reports')}
            >
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-secondary" />
                  View Reports
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Analyze your productivity and progress</CardDescription>
              </CardContent>
            </Card>
          </div>

          {/* Notifications */}
          <Notifications userId={user.id} />
        </div>
      </main>
    </div>
  );
}