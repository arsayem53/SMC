import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const status = searchParams.get('status');
	const serviceType = searchParams.get('service_type');
	
	const where: string[] = [];
	const params: (string | number)[] = [];
	
	if (status) { where.push('t.status = ?'); params.push(status); }
	if (serviceType) { where.push('t.service_type = ?'); params.push(serviceType); }
	
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	
	const [rows] = await pool.query(
		`SELECT t.*, COUNT(tb.id) AS bid_count
		 FROM tenders t
		 LEFT JOIN tender_bids tb ON t.id = tb.tender_id
		 ${whereSql}
		 GROUP BY t.id
		 ORDER BY t.created_at DESC`,
		params
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	const body = await req.json();
	const { title, description, service_type, budget_range, deadline, location } = body;
	if (!title || !service_type || !deadline) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	await pool.execute(
		`INSERT INTO tenders (title, description, service_type, budget_range, deadline, location)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		[title, description ?? null, service_type, budget_range ?? null, deadline, location ?? null]
	);
	return NextResponse.json({ message: 'Tender created' });
} 