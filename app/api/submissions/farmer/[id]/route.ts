import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const url = new URL(req.url);
	const parts = url.pathname.split('/');
	const farmerId = parseInt(parts[parts.length - 1] || '', 10);
	if (Number.isNaN(farmerId)) return NextResponse.json({ error: 'Invalid farmer id' }, { status: 400 });
	if (!(auth.role === 'admin' || auth.id === farmerId)) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}
	const [rows] = await pool.query(
		`SELECT fs.*, gd.crop_type, gd.region FROM farmer_submissions fs
		 LEFT JOIN government_demands gd ON fs.demand_id = gd.id
		 WHERE fs.farmer_id = ? ORDER BY fs.created_at DESC`,
		[farmerId]
	);
	return NextResponse.json(rows);
} 