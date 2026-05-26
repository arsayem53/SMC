import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
	const [rows] = await pool.query(
		`SELECT ra.id AS allocation_id, u.username AS reseller_name, i.crop_type, ra.max_selling_price, ra.status,
			COALESCE((SELECT COUNT(*) FROM complaints c WHERE c.reseller_id = ra.reseller_id AND c.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)),0) AS complaints_30d
		 FROM reseller_allocations ra
		 LEFT JOIN users u ON ra.reseller_id = u.id
		 LEFT JOIN inventory i ON ra.inventory_id = i.id
		 WHERE ra.status IN ('active','sold_out')
		 ORDER BY i.crop_type ASC`
	);
	return NextResponse.json(rows);
} 