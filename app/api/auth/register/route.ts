import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(req: Request) {
	try {
		const body = await req.json();
		const { username, email, phone, password, role } = body as {
			username: string; email: string; phone: string; password: string; role: 'admin'|'farmer'|'reseller'|'customer'|'transporter';
		};

		if (!username || !email || !phone || !password || !role) {
			return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
		}

		const passwordHash = await hashPassword(password);

		const conn = await pool.getConnection();
		try {
			await conn.beginTransaction();
			await conn.execute(
				`INSERT INTO users (username, email, phone, password_hash, role, is_verified, status)
				 VALUES (?, ?, ?, ?, ?, TRUE, 'active')`,
				[username, email, phone, passwordHash, role]
			);
			await conn.commit();
		} catch (e) {
			await conn.rollback();
			throw e;
		} finally {
			conn.release();
		}

		return NextResponse.json({ message: 'Registered successfully. You can now log in.' });
	} catch (err: unknown) {
		const msg = err instanceof Error ? err.message : 'Server error';
		return NextResponse.json({ error: msg }, { status: 500 });
	}
} 