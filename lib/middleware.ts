import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken } from './auth';
import { ensureDatabaseInitialized } from './database';

export async function authMiddleware(request: NextRequest) {
  await ensureDatabaseInitialized();
  
  const token =
    request.cookies.get('auth-token')?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '') ||
    '';
  
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await getUserFromToken(token);
  if (!user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }

  return { user };
}

export async function adminMiddleware(request: NextRequest) {
  const authResult = await authMiddleware(request);
  if (authResult instanceof NextResponse) return authResult;

  const { user } = authResult;
  if (user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  return { user };
}