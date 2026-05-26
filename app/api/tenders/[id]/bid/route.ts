import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function POST(req: Request) {
	const auth = await getAuthUser();
	if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	const url = new URL(req.url);
	const parts = url.pathname.split('/');
	const tenderId = parseInt(parts[parts.length - 2] || '', 10);
	if (Number.isNaN(tenderId)) return NextResponse.json({ error: 'Invalid tender id' }, { status: 400 });
	const body = await req.json();
	const { bid_amount, proposal } = body;
	if (!bid_amount) return NextResponse.json({ error: 'Missing bid_amount' }, { status: 400 });
	await pool.execute(
		`INSERT INTO tender_bids (tender_id, bidder_id, bid_amount, proposal) VALUES (?,?,?,?)`,
		[tenderId, auth.id, bid_amount, proposal ?? null]
	);
	return NextResponse.json({ message: 'Bid submitted' });
} 