import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser, requireRole } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await requireRole(['admin', 'customer']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const { searchParams } = new URL(req.url);
	const status = searchParams.get('status');

	const sql = `SELECT c.*, u.username AS customer_name, r.username AS reseller_name FROM complaints c
		LEFT JOIN users u ON c.customer_id = u.id
		LEFT JOIN users r ON c.reseller_id = r.id`;

	const where: string[] = [];
	const params: (string | number)[] = [];

	// Role-based filtering
	if (auth.role === 'customer') {
		where.push('c.customer_id = ?');
		params.push(auth.id);
	}

	if (status) {
		where.push('c.status = ?');
		params.push(status);
	}

	const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';

	const [rows] = await pool.query(sql + whereSql + ' ORDER BY c.created_at DESC', params);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const body = await req.json();
	const { reseller_id, reported_price, max_allowed_price, description, evidence_photo } = body;
	if (!reseller_id || !reported_price || !max_allowed_price) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	await pool.execute(
		`INSERT INTO complaints (customer_id, reseller_id, reported_price, max_allowed_price, description, evidence_photo)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		[auth.id, reseller_id, reported_price, max_allowed_price, description ?? null, evidence_photo ?? null]
	);
	return NextResponse.json({ message: 'Complaint submitted' });
} 