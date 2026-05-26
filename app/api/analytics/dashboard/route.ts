import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function GET() {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const [procurement] = await pool.query(
		`SELECT crop_type, SUM(quantity_required) AS total_demand, COUNT(*) AS demand_count, AVG(price_per_unit) AS avg_price
			FROM government_demands 
			WHERE created_at >= DATE_SUB(NOW(), INTERVAL 3 MONTH)
			GROUP BY crop_type
			ORDER BY total_demand DESC`
	);

	const [regional] = await pool.query(
		`SELECT gd.region, gd.crop_type,
			SUM(gd.quantity_required) AS total_demand,
			SUM(fs.expected_yield) AS total_supply,
			(SUM(fs.expected_yield) - SUM(gd.quantity_required)) AS supply_gap
			FROM government_demands gd
			LEFT JOIN farmer_submissions fs ON gd.id = fs.demand_id
			GROUP BY gd.region, gd.crop_type`
	);

	const [resellerPerf] = await pool.query(`SELECT * FROM reseller_performance_view`);

	return NextResponse.json({ procurement, regional, resellerPerf });
} 