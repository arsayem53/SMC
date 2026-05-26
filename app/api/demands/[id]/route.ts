import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const { id } = await params;
	const body = await req.json();
	const { crop_type, quantity_required, deadline, price_per_unit, region, status } = body;

	if (!crop_type || !quantity_required || !deadline) {
		return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
	}

	try {
		await pool.execute(
			`UPDATE government_demands SET crop_type = ?, quantity_required = ?, deadline = ?, price_per_unit = ?, region = ?, status = ? WHERE id = ?`,
			[crop_type, quantity_required, deadline, price_per_unit ?? null, region ?? null, status ?? 'open', id]
		);
		return NextResponse.json({ message: 'Demand updated successfully' });
	} catch (error) {
		console.error('Error updating demand:', error);
		return NextResponse.json({ error: 'Failed to update demand' }, { status: 500 });
	}
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const { id } = await params;

	try {
		// Check if demand has any associated submissions
		const [submissions] = await pool.query(
			'SELECT COUNT(*) as count FROM farmer_submissions WHERE demand_id = ?',
			[id]
		);

		if ((submissions as any[])[0].count > 0) {
			return NextResponse.json({ error: 'Cannot delete demand with existing submissions' }, { status: 400 });
		}

		await pool.execute('DELETE FROM government_demands WHERE id = ?', [id]);
		return NextResponse.json({ message: 'Demand deleted successfully' });
	} catch (error) {
		console.error('Error deleting demand:', error);
		return NextResponse.json({ error: 'Failed to delete demand' }, { status: 500 });
	}
}
