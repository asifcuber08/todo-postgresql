import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { pool } from './database';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(user: User): string {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getUserFromToken(token: string): Promise<User | null> {
  const decoded = verifyToken(token);
  if (!decoded) return null;

  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT id, email, name, role, avatar FROM users WHERE id = $1',
      [decoded.userId]
    );
    return result.rows[0] || null;
  } finally {
    client.release();
  }
}