import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

interface PublicUser { 
  id: number; 
  username: string; 
  email: string; 
  phone: string; 
  role: string; 
  status: string; 
  created_at: string 
}

export async function GET(request: Request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  // Only admins can get user lists
  if (auth.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role');
  const status = searchParams.get('status');
  
  let query = `SELECT id, username, email, phone, role, status, created_at FROM users WHERE 1=1`;
  const params: any[] = [];
  
  if (role) {
    query += ` AND role = ?`;
    params.push(role);
  }
  
  if (status) {
    query += ` AND status = ?`;
    params.push(status);
  }
  
  query += ` ORDER BY created_at DESC`;
  
  try {
    const [rows] = await pool.execute(query, params);
    const users = rows as PublicUser[];
    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
