import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
import { ensureDatabaseInitialized, pool } from '@/lib/database';
import { verifyPassword, generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseInitialized();
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const result = rows[0] as any;

    if (!result) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const isValidPassword = await verifyPassword(password, result.password);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = generateToken({
      id: result.id,
      email: result.email,
      name: result.name,
      role: result.role,
      avatar: result.avatar,
    });

    const { password: _, ...userWithoutPassword } = result;

    const res = NextResponse.json({
      message: 'Login successful',
      token,
      user: userWithoutPassword,
    });

    // Also set cookie on server for reliability
    const isProd = process.env.NODE_ENV === 'production';
    res.headers.set(
      'Set-Cookie',
      `auth-token=${token}; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax${isProd ? '; Secure' : ''}`
    );
    return res;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}