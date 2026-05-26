import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

export async function PUT(req: Request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const saleId = parseInt(parts[parts.length - 1] || '', 10);
  
  if (Number.isNaN(saleId)) {
    return NextResponse.json({ error: 'Invalid sale ID' }, { status: 400 });
  }
  
  try {
    const body = await req.json();
    const { payment_status, delivery_status } = body;
    
    // Verify the sale belongs to the authenticated reseller
    const [saleRows] = await pool.execute(
      'SELECT reseller_id FROM purchases WHERE id = ?',
      [saleId]
    );
    
    if (!Array.isArray(saleRows) || saleRows.length === 0) {
      return NextResponse.json({ error: 'Sale not found' }, { status: 404 });
    }
    
    const sale = saleRows[0] as any;
    if (auth.role !== 'admin' && auth.id !== sale.reseller_id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    
    // Build update query dynamically
    const updateFields: string[] = [];
    const updateValues: any[] = [];
    
    if (payment_status !== undefined) {
      updateFields.push('payment_status = ?');
      updateValues.push(payment_status);
    }
    
    if (delivery_status !== undefined) {
      updateFields.push('delivery_status = ?');
      updateValues.push(delivery_status);
    }
    
    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }
    
    updateValues.push(saleId);
    
    await pool.execute(
      `UPDATE purchases SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );
    
    return NextResponse.json({ message: 'Sale status updated successfully' });
  } catch (error) {
    console.error('Error updating sale status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
