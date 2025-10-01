'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sidebar } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  CheckSquare, 
  FileText, 
  TrendingUp, 
  UserCheck, 
  UserX,
  AlertCircle,
  Clock
} from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface Stats {
  totalUsers: number;
  activeUsers: number;
  disabledUsers: number;
  totalTodos: number;
  pendingTodos: number;
  completedTodos: number;
  totalFiles: number;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    activeUsers: 0,
    disabledUsers: 0,
    totalTodos: 0,
    pendingTodos: 0,
    completedTodos: 0,
    totalFiles: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Fetch user data using the API endpoint
      const meResponse = await fetch('/api/auth/me', {
        credentials: 'include',
        cache: 'no-store'
      });

      if (!meResponse.ok) {
        window.location.href = '/auth/login';
        return;
      }

      const meData = await meResponse.json();
      const userData = meData.user;

      if (!userData) {
        window.location.href = '/auth/login';
        return;
      }

      if (userData.role !== 'admin') {
        window.location.href = '/dashboard';
        return;
      }

      setUser(userData);

      // Load stats
      const [usersRes, todosRes, filesRes] = await Promise.all([
        fetch('/api/admin/users', { credentials: 'include' }),
        fetch('/api/todos', { credentials: 'include' }),
        fetch('/api/files', { credentials: 'include' }),
      ]);

      const usersData = await usersRes.json();
      const todosData = await todosRes.json();
      const filesData = await filesRes.json();

      const newStats = {
        totalUsers: usersData.users.length,
        activeUsers: usersData.users.filter((u: any) => u.status === 'active').length,
        disabledUsers: usersData.users.filter((u: any) => u.status === 'disabled').length,
        totalTodos: todosData.todos.length,
        pendingTodos: todosData.todos.filter((t: any) => t.status === 'pending').length,
        completedTodos: todosData.todos.filter((t: any) => t.status === 'completed').length,
        totalFiles: filesData.files.length,
      };

      setStats(newStats);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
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
          <div className="md:mt-0 mt-16">
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              System overview and management
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <UserCheck className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
                <p className="text-xs text-muted-foreground">
                  Currently active
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Todos</CardTitle>
                <CheckSquare className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{stats.totalTodos}</div>
                <p className="text-xs text-muted-foreground">
                  All todos created
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Files</CardTitle>
                <FileText className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{stats.totalFiles}</div>
                <p className="text-xs text-muted-foreground">
                  Files uploaded
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Todo Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2 text-yellow-500" />
                  Todo Status Overview
                </CardTitle>
                <CardDescription>
                  Current distribution of todo statuses
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Pending</span>
                  <Badge variant="secondary">{stats.pendingTodos}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Completed</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    {stats.completedTodos}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">In Progress</span>
                  <Badge variant="outline">
                    {stats.totalTodos - stats.pendingTodos - stats.completedTodos}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-blue-500" />
                  User Status Overview
                </CardTitle>
                <CardDescription>
                  Current distribution of user statuses
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Active</span>
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    {stats.activeUsers}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Disabled</span>
                  <Badge variant="destructive">
                    {stats.disabledUsers}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/admin/users'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-primary" />
                  Manage Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  View and manage user accounts
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/admin/todos'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckSquare className="h-5 w-5 mr-2 text-secondary" />
                  All Todos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  View and manage all todos
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => window.location.href = '/dashboard/files'}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-accent" />
                  File Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  Manage uploaded files
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}