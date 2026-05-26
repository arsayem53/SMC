import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function GET(req: Request) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	
	const [rows] = await pool.query(
		`SELECT ra.*, u.username AS reseller_name, i.crop_type, i.quantity AS total_inventory_quantity
		 FROM reseller_allocations ra
		 LEFT JOIN users u ON ra.reseller_id = u.id
		 LEFT JOIN inventory i ON ra.inventory_id = i.id
		 ORDER BY ra.allocation_date DESC`
	);
	return NextResponse.json(rows);
}

export async function POST(req: Request) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	const body = await req.json();
	const { inventory_id, reseller_id, quantity, max_selling_price } = body;
	if (!inventory_id || !reseller_id || !quantity || !max_selling_price) {
		return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
	}
	const conn = await pool.getConnection();
	try {
		await conn.beginTransaction();
		await conn.query('CALL AllocateInventoryToReseller(?, ?, ?, ?)', [inventory_id, reseller_id, quantity, max_selling_price]);
		await conn.commit();
		return NextResponse.json({ message: 'Allocated' });
	} catch (e: unknown) {
		await conn.rollback();
		const msg = e instanceof Error ? e.message : 'Allocation failed';
		return NextResponse.json({ error: msg }, { status: 400 });
	} finally {
		conn.release();
	}
} 