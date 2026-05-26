import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyPassword, signToken } from '@/lib/auth';

interface DbUser {
	id: number;
	username: string;
	email: string;
	phone: string;
	password_hash: string;
	role: 'admin'|'farmer'|'reseller'|'customer'|'transporter';
}

export async function POST(req: Request) {
	try {
		const body = await req.json();
		const { identifier, password } = body as { identifier: string; password: string };
		if (!identifier || !password) {
			return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
		}

		const [rows] = await pool.execute(
			`SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1`,
			[identifier, identifier]
		);
		const users = rows as DbUser[];
		if (users.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });
		const user = users[0];
		const ok = await verifyPassword(password, user.password_hash);
		if (!ok) return NextResponse.json({ error: 'Invalid password' }, { status: 401 });

		const token = signToken({ id: user.id, role: user.role, username: user.username });
		const res = NextResponse.json({ message: 'Logged in', user: { id: user.id, role: user.role, username: user.username } });
		res.cookies.set('smc_token', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 7 });
		return res;
	} catch (err: unknown) {
		const msg = err instanceof Error ? err.message : 'Server error';
		return NextResponse.json({ error: msg }, { status: 500 });
	}
} 