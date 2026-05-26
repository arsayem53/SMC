import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
	const [rows] = await pool.query(`SELECT * FROM tenders WHERE status = 'open' AND deadline >= CURDATE() ORDER BY deadline ASC`);
	return NextResponse.json(rows);
} 