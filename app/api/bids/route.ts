import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, getAuthUser } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	
	const { searchParams } = new URL(req.url);
	const tenderId = searchParams.get('tender_id');
	const status = searchParams.get('status');
	
	const where: string[] = [];
	const params: (string | number)[] = [];
	
	// Role-based filtering
	if (auth.role === 'transporter') {
		where.push('tb.bidder_id = ?');
		params.push(auth.id);
	}
	
	if (tenderId) { where.push('tb.tender_id = ?'); params.push(parseInt(tenderId)); }
	if (status) { where.push('tb.status = ?'); params.push(status); }
	
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	
	const [rows] = await pool.query(
		`SELECT tb.*, t.title AS tender_title, t.service_type, u.username AS bidder_name
		 FROM tender_bids tb
		 LEFT JOIN tenders t ON tb.tender_id = t.id
		 LEFT JOIN users u ON tb.bidder_id = u.id
		 ${whereSql}
		 ORDER BY tb.submitted_at DESC`,
		params
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await requireRole(['transporter']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const body = await req.json();
	const { tender_id, bid_amount, delivery_time, notes } = body;
	
	if (!tender_id || !bid_amount || !delivery_time) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	
	await pool.execute(
		`INSERT INTO tender_bids (tender_id, bidder_id, bid_amount, delivery_time, notes)
		 VALUES (?, ?, ?, ?, ?)`,
		[tender_id, auth.id, bid_amount, delivery_time, notes ?? null]
	);
	
	return NextResponse.json({ message: 'Bid submitted' });
}
