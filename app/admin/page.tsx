'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sidebar } from '@/components/ui/sidebar';
import { CheckSquare, Users, FileText, TrendingUp, AlertCircle, Clock } from 'lucide-react';
import { getUserFromToken } from '@/lib/auth';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AdminStats {
  totalTodos: number;
  totalUsers: number;
  completedTodos: number;
  pendingTodos: number;
  overdueTodos: number;
  todaysTodos: number;
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<AdminStats>({
    totalTodos: 0,
    totalUsers: 0,
    completedTodos: 0,
    pendingTodos: 0,
    overdueTodos: 0,
    todaysTodos: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        if (!userData || userData.role !== 'admin') {
          window.location.href = '/dashboard';
          return;
        }

        setUser(userData);

        // Fetch admin stats
        const [todosResponse, usersResponse] = await Promise.all([
          fetch('/api/todos', {
            headers: { 'Cookie': `auth-token=${token}` },
          }),
          fetch('/api/admin/users', {
            headers: { 'Cookie': `auth-token=${token}` },
          }),
        ]);

        if (todosResponse.ok && usersResponse.ok) {
          const todosData = await todosResponse.json();
          const usersData = await usersResponse.json();
          
          const todos = todosData.todos;
          const today = new Date().toDateString();

          const newStats: AdminStats = {
            totalTodos: todos.length,
            totalUsers: usersData.users.length,
            completedTodos: todos.filter((t: any) => t.status === 'completed').length,
            pendingTodos: todos.filter((t: any) => t.status === 'pending').length,
            overdueTodos: todos.filter((t: any) => 
              t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
            ).length,
            todaysTodos: todos.filter((t: any) => 
              t.due_date && new Date(t.due_date).toDateString() === today
            ).length,
          };

          setStats(newStats);
        }
      } catch (error) {
        console.error('Error loading admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
          <p>Loading admin dashboard...</p>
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
          <div className="md:mt-0 mt-16">
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Overview of system activity and user management
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  Registered users
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Todos</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Across all users
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Todos</CardTitle>
                <CheckSquare className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.completedTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Successfully finished
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Todos</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{stats.pendingTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Awaiting action
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Due Today</CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.todaysTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Tasks due today
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{stats.overdueTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Need attention
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Overdue Alert */}
          {stats.overdueTodos > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="flex items-center text-red-700">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  System Alert: Overdue Todos
                </CardTitle>
                <CardDescription className="text-red-600">
                  There are {stats.overdueTodos} overdue todo{stats.overdueTodos > 1 ? 's' : ''} across all users that may need attention.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/admin/users'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-primary" />
                  Manage Users
                </CardTitle>
                <CardDescription>
                  View and manage user accounts
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/admin/todos'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-secondary" />
                  All Todos
                </CardTitle>
                <CardDescription>
                  Monitor and manage all user todos
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/admin/reports'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-accent" />
                  System Reports
                </CardTitle>
                <CardDescription>
                  View detailed analytics and reports
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}