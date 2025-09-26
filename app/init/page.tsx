'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, AlertCircle, CheckCircle } from 'lucide-react';

export default function InitPage() {
  const [status, setStatus] = useState<'idle' | 'initializing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const initializeDatabase = async () => {
    setStatus('initializing');
    setMessage('Initializing database...');
    
    try {
      const response = await fetch('/api/init', {
        method: 'POST',
      });
      
      if (response.ok) {
        setStatus('success');
        setMessage('Database initialized successfully! You can now use the application.');
      } else {
        throw new Error('Failed to initialize database');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Failed to initialize database. Please check your database connection.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <CheckSquare className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-6 text-3xl font-bold text-gray-900">Initialize TodoApp</h2>
          <p className="mt-2 text-sm text-gray-600">
            Set up the database and create the admin account
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Database Setup</CardTitle>
            <CardDescription>
              Click the button below to initialize the database with required tables and create the admin account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {status === 'idle' && (
              <>
                <p className="text-sm text-gray-600">
                  This will create:
                </p>
                <ul className="text-sm text-gray-600 list-disc list-inside space-y-1">
                  <li>Users table</li>
                  <li>Todos table</li>
                  <li>Admin account (admin@todoapp.com / admin123)</li>
                </ul>
                <Button onClick={initializeDatabase} className="w-full">
                  Initialize Database
                </Button>
              </>
            )}

            {status === 'initializing' && (
              <div className="text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4"></div>
                <p className="text-sm text-gray-600">{message}</p>
              </div>
            )}

            {status === 'success' && (
              <div className="text-center space-y-4">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                <p className="text-sm text-green-600">{message}</p>
                <div className="space-y-2">
                  <Button onClick={() => window.location.href = '/auth/login'} className="w-full">
                    Go to Login
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/'} 
                    className="w-full"
                  >
                    Back to Home
                  </Button>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div className="text-center space-y-4">
                <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
                <p className="text-sm text-red-600">{message}</p>
                <Button onClick={() => setStatus('idle')} variant="outline" className="w-full">
                  Try Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {status === 'success' && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="text-green-800">Admin Account Created</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-green-700 mb-2">
                Use these credentials to log in as admin:
              </p>
              <div className="bg-white p-3 rounded border text-sm">
                <p><strong>Email:</strong> admin@todoapp.com</p>
                <p><strong>Password:</strong> admin123</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}