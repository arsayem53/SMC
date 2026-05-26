import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, getAuthUser } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const { searchParams } = new URL(req.url);
	const status = searchParams.get('status');
	const farmerId = searchParams.get('farmer_id');
	
	const where: string[] = [];
	const params: (string | number)[] = [];
	
	if (status) { where.push('fs.status = ?'); params.push(status); }
	if (farmerId) { where.push('fs.farmer_id = ?'); params.push(parseInt(farmerId)); }
	
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	
	const [rows] = await pool.query(
		`SELECT fs.*, gd.crop_type, gd.region, u.username AS farmer_name
		 FROM farmer_submissions fs
		 LEFT JOIN government_demands gd ON fs.demand_id = gd.id
		 LEFT JOIN users u ON fs.farmer_id = u.id
		 ${whereSql}
		 ORDER BY fs.created_at DESC`,
		params
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await requireRole(['farmer']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	const body = await req.json();
	const { demand_id, expected_yield, harvest_date, location } = body;
	if (!demand_id || !expected_yield || !harvest_date) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	await pool.execute(
		`INSERT INTO farmer_submissions (farmer_id, demand_id, expected_yield, harvest_date, location)
		 VALUES (?, ?, ?, ?, ?)`,
		[auth.id, demand_id, expected_yield, harvest_date, location ?? null]
	);
	return NextResponse.json({ message: 'Submission created' });
} 