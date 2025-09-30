// lib/auth-client.ts
// Client-side auth utilities that don't import database

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

// Client-side function to get user from token via API
export async function getUserFromToken(token: string): Promise<User | null> {
  try {
    const response = await fetch('/api/auth/me');

    if (response.ok) {
      const userData = await response.json();
      return userData.user;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting user from token:', error);
    return null;
  }
}
