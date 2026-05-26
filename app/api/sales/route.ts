import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

interface SaleWithDetails {
  id: number;
  customer_id: number;
  reseller_id: number;
  allocation_id: number;
  quantity: number;
  unit_price: number;
  total_amount: number;
  purchase_date: string;
  customer_name?: string;
  crop_type?: string;
  payment_status: string;
  delivery_status: string;
}

interface SalesStats {
  total_sales: number;
  total_revenue: number;
  pending_deliveries: number;
  average_sale_value: number;
}

export async function GET(request: Request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const { searchParams } = new URL(request.url);
  const resellerId = searchParams.get('reseller_id');
  const statsOnly = searchParams.get('stats_only');
  
  try {
    // If requesting stats only
    if (statsOnly === 'true') {
      let statsQuery = `
        SELECT 
          COUNT(*) as total_sales,
          COALESCE(SUM(total_amount), 0) as total_revenue,
          0 as pending_deliveries,
          COALESCE(AVG(total_amount), 0) as average_sale_value
        FROM purchases 
        WHERE 1=1
      `;
      const statsParams: any[] = [];
      
      if (resellerId) {
        statsQuery += ` AND reseller_id = ?`;
        statsParams.push(resellerId);
      } else if (auth.role === 'reseller') {
        statsQuery += ` AND reseller_id = ?`;
        statsParams.push(auth.id);
      }
      
      const [statsRows] = await pool.execute(statsQuery, statsParams);
      const rawStats = (statsRows as any[])[0];
      const stats: SalesStats = {
        total_sales: Number(rawStats.total_sales),
        total_revenue: Number(rawStats.total_revenue),
        pending_deliveries: Number(rawStats.pending_deliveries),
        average_sale_value: Number(rawStats.average_sale_value)
      };
      
      return NextResponse.json(stats);
    }
    
    // Get detailed sales data
    let query = `
      SELECT 
        p.*,
        u.username as customer_name,
        i.crop_type,
        'completed' as payment_status,
        'delivered' as delivery_status
      FROM purchases p
      LEFT JOIN users u ON p.customer_id = u.id
      LEFT JOIN reseller_allocations a ON p.allocation_id = a.id
      LEFT JOIN inventory i ON a.inventory_id = i.id
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (resellerId) {
      query += ` AND p.reseller_id = ?`;
      params.push(resellerId);
    } else if (auth.role === 'reseller') {
      query += ` AND p.reseller_id = ?`;
      params.push(auth.id);
    }
    
    query += ` ORDER BY p.purchase_date DESC`;
    
    const [rows] = await pool.execute(query, params);
    const sales = (rows as any[]).map(row => ({
      ...row,
      id: Number(row.id),
      customer_id: Number(row.customer_id),
      reseller_id: Number(row.reseller_id),
      allocation_id: Number(row.allocation_id),
      quantity: Number(row.quantity),
      unit_price: Number(row.unit_price),
      total_amount: Number(row.total_amount)
    })) as SaleWithDetails[];
    
    return NextResponse.json(sales);
  } catch (error) {
    console.error('Error fetching sales:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
