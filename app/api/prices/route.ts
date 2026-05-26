import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole, getAuthUser } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await requireRole(['admin', 'reseller']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const { searchParams } = new URL(req.url);
	const resellerId = searchParams.get('reseller_id');
	const cropType = searchParams.get('crop_type');
	
	const where: string[] = [];
	const params: (string | number)[] = [];
	
	// Role-based filtering
	if (auth.role === 'reseller') {
		where.push('ra.reseller_id = ?');
		params.push(auth.id);
	} else if (auth.role === 'admin') {
		if (resellerId) { where.push('ra.reseller_id = ?'); params.push(parseInt(resellerId)); }
	}
	
	if (cropType) { where.push('i.crop_type = ?'); params.push(cropType); }
	
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	
	const [rows] = await pool.query(
		`SELECT ra.id, ra.reseller_id, ra.inventory_id, ra.max_selling_price, 
		        ra.allocated_quantity, ra.status AS allocation_status,
		        i.crop_type, i.unit, u.username AS reseller_name,
		        ra.allocation_date AS updated_at
		 FROM reseller_allocations ra
		 LEFT JOIN inventory i ON ra.inventory_id = i.id
		 LEFT JOIN users u ON ra.reseller_id = u.id
		 ${whereSql}
		 ORDER BY ra.allocation_date DESC`,
		params
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await requireRole(['admin', 'reseller']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const body = await req.json();
	const { allocation_id, max_selling_price } = body;
	
	if (!allocation_id || !max_selling_price) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	
	// Verify reseller owns this allocation or user is admin
	if (auth.role === 'reseller') {
		const [check] = await pool.query(
			'SELECT id FROM reseller_allocations WHERE id = ? AND reseller_id = ?',
			[allocation_id, auth.id]
		);
		if ((check as any[]).length === 0) {
			return NextResponse.json({ error: 'Allocation not found' }, { status: 404 });
		}
	}
	
	await pool.execute(
		'UPDATE reseller_allocations SET max_selling_price = ? WHERE id = ?',
		[max_selling_price, allocation_id]
	);
	
	return NextResponse.json({ message: 'Price updated' });
}
