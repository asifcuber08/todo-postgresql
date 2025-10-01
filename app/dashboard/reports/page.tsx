'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sidebar } from '@/components/ui/sidebar';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  CheckSquare,
  Clock,
  AlertCircle,
  Target,
  Award
} from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';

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
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

interface ReportStats {
  totalTodos: number;
  completedTodos: number;
  pendingTodos: number;
  inProgressTodos: number;
  overdueTodos: number;
  completionRate: number;
  avgCompletionTime: string;
  thisWeekCompleted: number;
  highPriorityCount: number;
}

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<ReportStats>({
    totalTodos: 0,
    completedTodos: 0,
    pendingTodos: 0,
    inProgressTodos: 0,
    overdueTodos: 0,
    completionRate: 0,
    avgCompletionTime: 'N/A',
    thisWeekCompleted: 0,
    highPriorityCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const meRes = await fetch('/api/auth/me', { 
        credentials: 'include',
        cache: 'no-store' 
      });

      if (!meRes.ok) {
        window.location.href = '/auth/login';
        return;
      }

      const me = await meRes.json();
      setUser(me.user);

      const todosResponse = await fetch('/api/todos', { credentials: 'include' });

      if (todosResponse.ok) {
        const data = await todosResponse.json();
        const todosList = data.todos;
        setTodos(todosList);

        // Calculate stats
        const completed = todosList.filter((t: Todo) => t.status === 'completed');
        const pending = todosList.filter((t: Todo) => t.status === 'pending');
        const inProgress = todosList.filter((t: Todo) => t.status === 'in_progress');
        const overdue = todosList.filter(
          (t: Todo) => t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
        );
        const highPriority = todosList.filter((t: Todo) => t.priority === 'high');

        // This week completed
        const weekStart = startOfWeek(new Date());
        const weekEnd = endOfWeek(new Date());
        const thisWeekCompleted = completed.filter((t: Todo) => {
          const updatedDate = new Date(t.updated_at);
          return updatedDate >= weekStart && updatedDate <= weekEnd;
        }).length;

        const completionRate = todosList.length > 0 
          ? Math.round((completed.length / todosList.length) * 100) 
          : 0;

        setStats({
          totalTodos: todosList.length,
          completedTodos: completed.length,
          pendingTodos: pending.length,
          inProgressTodos: inProgress.length,
          overdueTodos: overdue.length,
          completionRate,
          avgCompletionTime: 'N/A',
          thisWeekCompleted,
          highPriorityCount: highPriority.length,
        });
      }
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
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-2">
              Track your productivity and performance metrics
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{stats.completionRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {stats.completedTodos} of {stats.totalTodos} completed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                <Award className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{stats.thisWeekCompleted}</div>
                <p className="text-xs text-muted-foreground">
                  Todos completed this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">High Priority</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">{stats.highPriorityCount}</div>
                <p className="text-xs text-muted-foreground">
                  High priority tasks
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue</CardTitle>
                <Clock className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{stats.overdueTodos}</div>
                <p className="text-xs text-muted-foreground">
                  Tasks past due date
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Status Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2 text-primary" />
                  Status Distribution
                </CardTitle>
                <CardDescription>
                  Current breakdown of your todos by status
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
                  Performance Summary
                </CardTitle>
                <CardDescription>
                  Your productivity insights
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center">
                    <CheckSquare className="h-5 w-5 text-green-600 mr-2" />
                    <span className="text-sm font-medium">Total Completed</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{stats.completedTodos}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-blue-600 mr-2" />
                    <span className="text-sm font-medium">Active Tasks</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{stats.inProgressTodos}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-orange-600 mr-2" />
                    <span className="text-sm font-medium">Needs Attention</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{stats.overdueTodos}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-primary" />
                Quick Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.completionRate >= 80 && (
                <div className="flex items-start p-3 bg-green-50 rounded-lg">
                  <Award className="h-5 w-5 text-green-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-900">Excellent Progress!</p>
                    <p className="text-xs text-green-700">You have a high completion rate. Keep up the great work!</p>
                  </div>
                </div>
              )}

              {stats.overdueTodos > 0 && (
                <div className="flex items-start p-3 bg-orange-50 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-orange-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-orange-900">Overdue Tasks</p>
                    <p className="text-xs text-orange-700">You have {stats.overdueTodos} overdue task{stats.overdueTodos > 1 ? 's' : ''}. Consider prioritizing them.</p>
                  </div>
                </div>
              )}

              {stats.thisWeekCompleted > 0 && (
                <div className="flex items-start p-3 bg-blue-50 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Weekly Achievement</p>
                    <p className="text-xs text-blue-700">You completed {stats.thisWeekCompleted} task{stats.thisWeekCompleted > 1 ? 's' : ''} this week!</p>
                  </div>
                </div>
              )}

              {stats.totalTodos === 0 && (
                <div className="flex items-start p-3 bg-gray-50 rounded-lg">
                  <CheckSquare className="h-5 w-5 text-gray-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Get Started</p>
                    <p className="text-xs text-gray-700">Create your first todo to start tracking your productivity.</p>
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
