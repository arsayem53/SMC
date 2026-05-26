import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

interface PublicUser { id: number; username: string; email: string; phone: string; role: string; status: string; created_at: string }

export async function GET() {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const [rows] = await pool.execute(`SELECT id, username, email, phone, role, status, created_at FROM users WHERE id = ?`, [auth.id]);
	const users = rows as PublicUser[];
	if (users.length === 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });
	return NextResponse.json(users[0]);
} 