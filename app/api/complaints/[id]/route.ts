import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireRole } from '@/lib/utils';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const { id } = await params;
	const body = await req.json();
	const { status, admin_notes } = body;

	if (!status) {
		return NextResponse.json({ error: 'Status is required' }, { status: 400 });
	}

	try {
		await pool.execute(
			`UPDATE complaints SET status = ?, admin_notes = ?, resolved_at = ? WHERE id = ?`,
			[status, admin_notes ?? null, status === 'resolved' ? new Date() : null, id]
		);
		return NextResponse.json({ message: 'Complaint status updated successfully' });
	} catch (error) {
		console.error('Error updating complaint:', error);
		return NextResponse.json({ error: 'Failed to update complaint' }, { status: 500 });
	}
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await requireRole(['admin']);
	if (!auth) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

	const { id } = await params;

	try {
		await pool.execute('DELETE FROM complaints WHERE id = ?', [id]);
		return NextResponse.json({ message: 'Complaint deleted successfully' });
	} catch (error) {
		console.error('Error deleting complaint:', error);
		return NextResponse.json({ error: 'Failed to delete complaint' }, { status: 500 });
	}
}
