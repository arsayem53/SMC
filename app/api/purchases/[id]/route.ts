import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

	const { id } = await params;
	const body = await req.json();
	const { quantity, unit_price } = body;

	if (!quantity && !unit_price) {
		return NextResponse.json({ error: 'At least one field (quantity or unit_price) must be provided' }, { status: 400 });
	}

	try {
		// First, check if this purchase belongs to the current user
		const [existing] = await pool.query(
			'SELECT * FROM purchases WHERE id = ? AND customer_id = ?',
			[id, auth.id]
		) as any[];

		if (existing.length === 0) {
			return NextResponse.json({ error: 'Purchase not found or access denied' }, { status: 404 });
		}

		const purchase = existing[0];
		const newQuantity = quantity ? Number(quantity) : purchase.quantity;
		const newUnitPrice = unit_price ? Number(unit_price) : purchase.unit_price;
		const newTotalAmount = newQuantity * newUnitPrice;

		await pool.execute(
			`UPDATE purchases SET quantity = ?, unit_price = ?, total_amount = ?, updated_at = NOW() WHERE id = ? AND customer_id = ?`,
			[newQuantity, newUnitPrice, newTotalAmount, id, auth.id]
		);

		return NextResponse.json({ message: 'Purchase updated successfully' });
	} catch (error) {
		console.error('Error updating purchase:', error);
		return NextResponse.json({ error: 'Failed to update purchase' }, { status: 500 });
	}
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

	const { id } = await params;

	try {
		// Check if this purchase belongs to the current user and is recent (within 24 hours)
		const [existing] = await pool.query(
			`SELECT * FROM purchases WHERE id = ? AND customer_id = ? 
			 AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`,
			[id, auth.id]
		) as any[];

		if (existing.length === 0) {
			return NextResponse.json({
				error: 'Purchase not found, access denied, or too old to cancel (>24 hours)'
			}, { status: 404 });
		}

		await pool.execute('DELETE FROM purchases WHERE id = ? AND customer_id = ?', [id, auth.id]);
		return NextResponse.json({ message: 'Purchase cancelled successfully' });
	} catch (error) {
		console.error('Error deleting purchase:', error);
		return NextResponse.json({ error: 'Failed to cancel purchase' }, { status: 500 });
	}
}
