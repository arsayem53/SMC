import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser, requireRole } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await requireRole(['admin', 'reseller', 'customer']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const { searchParams } = new URL(req.url);
	const customerId = searchParams.get('customer_id');
	const resellerId = searchParams.get('reseller_id');
	
	const where: string[] = [];
	const params: (string | number)[] = [];
	
	// Role-based filtering
	if (auth.role === 'customer') {
		where.push('p.customer_id = ?');
		params.push(auth.id);
	} else if (auth.role === 'reseller') {
		where.push('p.reseller_id = ?');
		params.push(auth.id);
	} else if (auth.role === 'admin') {
		if (customerId) { where.push('p.customer_id = ?'); params.push(parseInt(customerId)); }
		if (resellerId) { where.push('p.reseller_id = ?'); params.push(parseInt(resellerId)); }
	}
	
	const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
	
	const [rows] = await pool.query(
		`SELECT p.*, c.username AS customer_name, r.username AS reseller_name, 
		        ra.inventory_id, i.crop_type
		 FROM purchases p
		 LEFT JOIN users c ON p.customer_id = c.id
		 LEFT JOIN users r ON p.reseller_id = r.id
		 LEFT JOIN reseller_allocations ra ON p.allocation_id = ra.id
		 LEFT JOIN inventory i ON ra.inventory_id = i.id
		 ${whereSql}
		 ORDER BY p.purchase_date DESC`,
		params
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	
	const body = await req.json();
	const { reseller_id, allocation_id, quantity, unit_price } = body;
	
	if (!reseller_id || !allocation_id || !quantity || !unit_price) {
		return NextResponse.json({ error: 'Missing required fields: reseller_id, allocation_id, quantity, unit_price' }, { status: 400 });
	}
	
	const total_amount = Number(unit_price) * Number(quantity);
	
	try {
		await pool.execute(
			`INSERT INTO purchases (customer_id, reseller_id, allocation_id, quantity, unit_price, total_amount)
			 VALUES (?, ?, ?, ?, ?, ?)`,
			[auth.id, reseller_id, allocation_id, quantity, unit_price, total_amount]
		);
		return NextResponse.json({ message: 'Purchase recorded successfully' });
	} catch (error) {
		console.error('Error creating purchase:', error);
		return NextResponse.json({ error: 'Failed to record purchase' }, { status: 500 });
	}
} 