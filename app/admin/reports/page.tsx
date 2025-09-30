'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sidebar } from '@/components/ui/sidebar';
import { 
  BarChart3, 
  Users, 
  CheckSquare, 
  TrendingUp,
  FileText,
  Clock,
  AlertCircle,
  Award
} from 'lucide-react';
import { toast } from 'sonner';
import { startOfWeek, endOfWeek } from 'date-fns';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  status: string;
}

interface Todo {
  id: number;
  title: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  created_at: string;
  updated_at: string;
  created_by: number;
  assigned_to: number | null;
}

interface ReportStats {
  totalUsers: number;
  activeUsers: number;
  totalTodos: number;
  completedTodos: number;
  pendingTodos: number;
  inProgressTodos: number;
  overdueTodos: number;
  completionRate: number;
  thisWeekCompleted: number;
  totalFiles: number;
  highPriorityCount: number;
  avgTodosPerUser: number;
}

export default function AdminReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<ReportStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalTodos: 0,
    completedTodos: 0,
    pendingTodos: 0,
    inProgressTodos: 0,
    overdueTodos: 0,
    completionRate: 0,
    thisWeekCompleted: 0,
    totalFiles: 0,
    highPriorityCount: 0,
    avgTodosPerUser: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });

      if (!meRes.ok) {
        window.location.href = '/auth/login';
        return;
      }

      const me = await meRes.json();
      const userData = me.user;

      if (userData.role !== 'admin') {
        window.location.href = '/dashboard';
        return;
      }

      setUser(userData);

      // Load all data
      const [usersRes, todosRes, filesRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/todos'),
        fetch('/api/files'),
      ]);

      const usersData = await usersRes.json();
      const todosData = await todosRes.json();
      const filesData = await filesRes.json();

      const users = usersData.users;
      const todos = todosData.todos;
      const files = filesData.files;

      // Calculate stats
      const completed = todos.filter((t: Todo) => t.status === 'completed');
      const pending = todos.filter((t: Todo) => t.status === 'pending');
      const inProgress = todos.filter((t: Todo) => t.status === 'in_progress');
      const overdue = todos.filter(
        (t: Todo) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
      );
      const highPriority = todos.filter((t: Todo) => t.priority === 'high');

      // This week completed
      const weekStart = startOfWeek(new Date());
      const weekEnd = endOfWeek(new Date());
      const thisWeekCompleted = completed.filter((t: Todo) => {
        const updatedDate = new Date(t.updated_at);
        return updatedDate >= weekStart && updatedDate <= weekEnd;
      }).length;

      const completionRate = todos.length > 0 
        ? Math.round((completed.length / todos.length) * 100) 
        : 0;

      const activeUsers = users.filter((u: User) => u.status === 'active').length;
      const avgTodosPerUser = users.length > 0 ? Math.round(todos.length / users.length) : 0;

      setStats({
        totalUsers: users.length,
        activeUsers,
        totalTodos: todos.length,
        completedTodos: completed.length,
        pendingTodos: pending.length,
        inProgressTodos: inProgress.length,
        overdueTodos: overdue.length,
        completionRate,
        thisWeekCompleted,
        totalFiles: files.length,
        highPriorityCount: highPriority.length,
        avgTodosPerUser,
      });
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load reports');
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
            <h1 className="text-3xl font-bold text-gray-900">System Reports</h1>
            <p className="text-gray-600 mt-2">
              Comprehensive analytics and system-wide metrics
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.activeUsers} active users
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
                  {stats.avgTodosPerUser} avg per user
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.completionRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {stats.completedTodos} completed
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
                  Uploaded attachments
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                  Todo Status Distribution
                </CardTitle>
                <CardDescription>
                  System-wide todo status breakdown
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Completed</span>
                    <span className="text-sm text-muted-foreground">{stats.completedTodos}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${stats.totalTodos > 0 ? (stats.completedTodos / stats.totalTodos) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">In Progress</span>
                    <span className="text-sm text-muted-foreground">{stats.inProgressTodos}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${stats.totalTodos > 0 ? (stats.inProgressTodos / stats.totalTodos) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Pending</span>
                    <span className="text-sm text-muted-foreground">{stats.pendingTodos}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: `${stats.totalTodos > 0 ? (stats.pendingTodos / stats.totalTodos) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-primary" />
                  System Performance
                </CardTitle>
                <CardDescription>
                  Key performance indicators
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <Award className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium">This Week</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{stats.thisWeekCompleted}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                    <span className="text-sm font-medium">High Priority</span>
                  </div>
                  <span className="text-lg font-bold text-red-600">{stats.highPriorityCount}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-orange-600 mr-2" />
                    <span className="text-sm font-medium">Overdue</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{stats.overdueTodos}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-primary" />
                  User Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Users</span>
                  <span className="text-lg font-bold">{stats.totalUsers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Users</span>
                  <span className="text-lg font-bold text-green-600">{stats.activeUsers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Avg Todos/User</span>
                  <span className="text-lg font-bold text-blue-600">{stats.avgTodosPerUser}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckSquare className="h-5 w-5 mr-2 text-primary" />
                  Todo Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Todos</span>
                  <span className="text-lg font-bold">{stats.totalTodos}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Completed</span>
                  <span className="text-lg font-bold text-green-600">{stats.completedTodos}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active</span>
                  <span className="text-lg font-bold text-blue-600">{stats.inProgressTodos}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-primary" />
                  Content Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Files</span>
                  <span className="text-lg font-bold">{stats.totalFiles}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">High Priority</span>
                  <span className="text-lg font-bold text-red-600">{stats.highPriorityCount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Overdue</span>
                  <span className="text-lg font-bold text-orange-600">{stats.overdueTodos}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                System Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.completionRate >= 70 && (
                <div className="flex items-start p-3 bg-green-50 rounded-lg">
                  <Award className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-900">Strong Performance</p>
                    <p className="text-xs text-green-700">System-wide completion rate is {stats.completionRate}%. Users are staying productive!</p>
                  </div>
                </div>
              )}

              {stats.overdueTodos > 5 && (
                <div className="flex items-start p-3 bg-orange-50 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-900">Attention Needed</p>
                    <p className="text-xs text-orange-700">There are {stats.overdueTodos} overdue tasks across the system. Consider sending reminders.</p>
                  </div>
                </div>
              )}

              {stats.thisWeekCompleted > 0 && (
                <div className="flex items-start p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Weekly Progress</p>
                    <p className="text-xs text-blue-700">{stats.thisWeekCompleted} tasks completed this week across all users.</p>
                  </div>
                </div>
              )}

              {stats.totalUsers > 0 && stats.activeUsers / stats.totalUsers < 0.5 && (
                <div className="flex items-start p-3 bg-yellow-50 rounded-lg">
                  <Users className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-900">User Engagement</p>
                    <p className="text-xs text-yellow-700">Less than 50% of users are active. Consider engagement strategies.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
