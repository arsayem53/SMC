import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const url = new URL(req.url);
	const parts = url.pathname.split('/');
	const resellerId = parseInt(parts[parts.length - 1] || '', 10);
	if (Number.isNaN(resellerId)) return NextResponse.json({ error: 'Invalid reseller id' }, { status: 400 });
	if (!(auth.role === 'admin' || auth.id === resellerId)) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}
	const [rows] = await pool.query(
		`SELECT ra.*, i.crop_type, i.unit FROM reseller_allocations ra
		 LEFT JOIN inventory i ON ra.inventory_id = i.id
		 WHERE ra.reseller_id = ? ORDER BY ra.allocation_date DESC`,
		[resellerId]
	);
	return NextResponse.json(rows);
} 