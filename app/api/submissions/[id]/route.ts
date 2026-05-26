import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

	const submissionId = parseInt((await params).id);
	const body = await req.json();

	// For admin status updates
	if (body.status && auth.role === 'admin') {
		const { status } = body as { status: 'submitted' | 'approved' | 'rejected' | 'harvested' };
		await pool.execute(`UPDATE farmer_submissions SET status = ? WHERE id = ?`, [status, submissionId]);
		return NextResponse.json({ message: 'Status updated' });
	}

	// For farmer submission updates (only if pending and owned by farmer)
	if (auth.role === 'farmer') {
		const { expected_yield, harvest_date, location } = body;

		// Check if submission belongs to farmer and is still pending
		const [rows] = await pool.query(
			`SELECT farmer_id, status FROM farmer_submissions WHERE id = ?`,
			[submissionId]
		) as any[];

		if (rows.length === 0) {
			return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
		}

		const submission = rows[0];
		if (submission.farmer_id !== auth.id) {
			return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
		}

		if (submission.status !== 'submitted') {
			return NextResponse.json({ error: 'Cannot edit submission after review' }, { status: 400 });
		}

		await pool.execute(
			`UPDATE farmer_submissions SET expected_yield = ?, harvest_date = ?, location = ? WHERE id = ?`,
			[expected_yield, harvest_date, location || null, submissionId]
		);

		return NextResponse.json({ message: 'Submission updated' });
	}

	return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

	const submissionId = parseInt((await params).id);

	if (auth.role === 'farmer') {
		// Check if submission belongs to farmer and is still pending
		const [rows] = await pool.query(
			`SELECT farmer_id, status FROM farmer_submissions WHERE id = ?`,
			[submissionId]
		) as any[];

		if (rows.length === 0) {
			return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
		}

		const submission = rows[0];
		if (submission.farmer_id !== auth.id) {
			return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
		}

		if (submission.status !== 'submitted') {
			return NextResponse.json({ error: 'Cannot delete submission after review' }, { status: 400 });
		}

		await pool.execute(`DELETE FROM farmer_submissions WHERE id = ?`, [submissionId]);
		return NextResponse.json({ message: 'Submission deleted' });
	}

	if (auth.role === 'admin') {
		await pool.execute(`DELETE FROM farmer_submissions WHERE id = ?`, [submissionId]);
		return NextResponse.json({ message: 'Submission deleted' });
	}

	return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
} 