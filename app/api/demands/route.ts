import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function POST(req: Request) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	const body = await req.json();
	const { crop_type, quantity_required, deadline, price_per_unit, region } = body;
	if (!crop_type || !quantity_required || !deadline) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	await pool.execute(
		`INSERT INTO government_demands (crop_type, quantity_required, deadline, price_per_unit, region, status, created_by) VALUES (?,?,?,?,?,'open',?)`,
		[crop_type, quantity_required, deadline, price_per_unit ?? null, region ?? null, auth.id]
	);
	return NextResponse.json({ message: 'Demand created' });
}

export async function GET(req: Request) {
	const { searchParams } = new URL(req.url);
	const status = searchParams.get('status');
	const region = searchParams.get('region');
	const crop = searchParams.get('crop');
	const where: string[] = [];
	const params: (string|number)[] = [];
	if (status) { where.push('gd.status = ?'); params.push(status); }
	if (region) { where.push('gd.region = ?'); params.push(region); }
	if (crop) { where.push('gd.crop_type = ?'); params.push(crop); }
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	const [rows] = await pool.query(
		`SELECT gd.*, u.username AS created_by_name FROM government_demands gd LEFT JOIN users u ON gd.created_by = u.id ${whereSql} ORDER BY gd.created_at DESC`,
		params
	);
	return NextResponse.json(rows as unknown[]);
} 