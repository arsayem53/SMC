import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
	const [rows] = await pool.query(
		`SELECT i.*, u.username AS farmer_name FROM inventory i
		 LEFT JOIN users u ON i.source_farmer_id = u.id
		 ORDER BY i.id DESC`
	);
	const [agg] = await pool.query(
		`SELECT crop_type, SUM(quantity) AS total_quantity, COUNT(*) AS lot_count FROM inventory GROUP BY crop_type`
	);
	return NextResponse.json({ items: rows, summary: agg });
} 