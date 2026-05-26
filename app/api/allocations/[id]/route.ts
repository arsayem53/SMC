import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

	const { id } = await params;
	const body = await req.json();
	const { allocated_quantity, max_selling_price, status } = body;

	try {
		// For non-admin users, verify they own the allocation
		if (auth.role !== 'admin') {
			const [allocationRows] = await pool.execute(
				'SELECT reseller_id FROM reseller_allocations WHERE id = ?',
				[id]
			);

			if (!Array.isArray(allocationRows) || allocationRows.length === 0) {
				return NextResponse.json({ error: 'Allocation not found' }, { status: 404 });
			}

			const allocation = allocationRows[0] as any;
			if (auth.id !== allocation.reseller_id) {
				return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
			}

			// Resellers can only update price and status, not quantity
			if (allocated_quantity !== undefined) {
				return NextResponse.json({ error: 'Resellers cannot modify allocated quantity' }, { status: 403 });
			}
		}

		// Build update query dynamically
		const updateFields: string[] = [];
		const updateValues: any[] = [];

		if (allocated_quantity !== undefined && auth.role === 'admin') {
			updateFields.push('allocated_quantity = ?');
			updateValues.push(allocated_quantity);
		}

		if (max_selling_price !== undefined) {
			updateFields.push('max_selling_price = ?');
			updateValues.push(max_selling_price);
		}

		if (status !== undefined) {
			updateFields.push('status = ?');
			updateValues.push(status);
		}

		if (updateFields.length === 0) {
			return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
		}

		updateValues.push(id);

		const tableName = auth.role === 'admin' ? 'allocations' : 'reseller_allocations';
		await pool.execute(
			`UPDATE ${tableName} SET ${updateFields.join(', ')} WHERE id = ?`,
			updateValues
		);

		return NextResponse.json({ message: 'Allocation updated successfully' });
	} catch (error) {
		console.error('Error updating allocation:', error);
		return NextResponse.json({ error: 'Failed to update allocation' }, { status: 500 });
	}
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth || auth.role !== 'admin') {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}

	const { id } = await params;

	try {
		// Check if allocation has any sales
		const [sales] = await pool.query(
			'SELECT COUNT(*) as count FROM purchases WHERE allocation_id = ?',
			[id]
		);

		if ((sales as any[])[0].count > 0) {
			return NextResponse.json({ error: 'Cannot delete allocation with existing sales' }, { status: 400 });
		}

		await pool.execute('DELETE FROM allocations WHERE id = ?', [id]);
		return NextResponse.json({ message: 'Allocation deleted successfully' });
	} catch (error) {
		console.error('Error deleting allocation:', error);
		return NextResponse.json({ error: 'Failed to delete allocation' }, { status: 500 });
	}
}
