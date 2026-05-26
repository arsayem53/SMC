import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

interface PricingStats {
  avg_margin: number;
  compliant_prices: number;
  total_crops: number;
  violations: number;
}

interface PriceEntryWithCompliance {
  id: number;
  crop_type: string;
  current_price: number;
  max_allowed_price: number;
  market_price: number;
  margin_percentage: number;
  last_updated: string;
  status: string;
  compliance_status: 'compliant' | 'warning' | 'violation';
}

export async function GET(request: Request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const { searchParams } = new URL(request.url);
  const resellerId = searchParams.get('reseller_id');
  const statsOnly = searchParams.get('stats_only');
  
  try {
    let currentResellerId = resellerId;
    if (!currentResellerId && auth.role === 'reseller') {
      currentResellerId = auth.id.toString();
    }
    
    if (!currentResellerId) {
      return NextResponse.json({ error: 'Reseller ID required' }, { status: 400 });
    }
    
    if (statsOnly === 'true') {
      // Calculate pricing stats
      const [statsRows] = await pool.execute(`
        SELECT 
          COUNT(*) as total_crops,
          AVG(CASE 
            WHEN max_selling_price > 0 THEN 
              ((max_selling_price - government_price) / government_price) * 100
            ELSE 0 
          END) as avg_margin,
          COUNT(CASE WHEN max_selling_price <= max_selling_price THEN 1 END) as compliant_prices,
          COUNT(CASE WHEN max_selling_price > max_selling_price * 1.15 THEN 1 END) as violations
        FROM reseller_allocations a
        JOIN inventory i ON a.inventory_id = i.id
        WHERE a.reseller_id = ? AND a.status = 'active'
      `, [currentResellerId]);
      
      const rawStats = (statsRows as any[])[0];
      const stats: PricingStats = {
        avg_margin: Number(rawStats.avg_margin || 0),
        compliant_prices: Number(rawStats.compliant_prices || 0),
        total_crops: Number(rawStats.total_crops || 0),
        violations: Number(rawStats.violations || 0)
      };
      return NextResponse.json(stats);
    }
    
    // Get detailed pricing data with compliance status
    const [rows] = await pool.execute(`
      SELECT 
        a.id,
        i.crop_type,
        a.max_selling_price as current_price,
        a.max_selling_price as max_allowed_price,
        a.government_price as market_price,
        CASE 
          WHEN a.max_selling_price > 0 THEN 
            ((a.max_selling_price - a.government_price) / a.government_price) * 100
          ELSE 0 
        END as margin_percentage,
        a.allocation_date as last_updated,
        a.status,
        CASE 
          WHEN a.max_selling_price > a.max_selling_price * 1.15 THEN 'violation'
          WHEN a.max_selling_price > a.max_selling_price * 1.10 THEN 'warning'
          ELSE 'compliant'
        END as compliance_status
      FROM reseller_allocations a
      JOIN inventory i ON a.inventory_id = i.id
      WHERE a.reseller_id = ? AND a.status = 'active'
      ORDER BY a.allocation_date DESC
    `, [currentResellerId]);
    
    const prices = (rows as any[]).map(row => ({
      ...row,
      id: Number(row.id),
      current_price: Number(row.current_price),
      max_allowed_price: Number(row.max_allowed_price),
      market_price: Number(row.market_price),
      margin_percentage: Number(row.margin_percentage)
    })) as PriceEntryWithCompliance[];
    return NextResponse.json(prices);
  } catch (error) {
    console.error('Error fetching pricing data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
