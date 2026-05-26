import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAuthUser } from '@/lib/utils';

interface BidStats {
  total_bids: number;
  pending_bids: number;
  won_bids: number;
  success_rate: number;
}

interface BidWithDetails {
  id: number;
  tender_id: number;
  bidder_id: number;
  bid_amount: number;
  delivery_time: number;
  notes?: string;
  status: string;
  created_at: string;
  tender_title?: string;
  service_type?: string;
  deadline?: string;
  location?: string;
}

export async function GET(request: Request) {
  const auth = await getAuthUser();
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const { searchParams } = new URL(request.url);
  const transporterId = searchParams.get('transporter_id');
  const statsOnly = searchParams.get('stats_only');
  
  try {
    let currentTransporterId = transporterId;
    if (!currentTransporterId && auth.role === 'transporter') {
      currentTransporterId = auth.id.toString();
    }
    
    if (!currentTransporterId) {
      return NextResponse.json({ error: 'Transporter ID required' }, { status: 400 });
    }
    
    if (statsOnly === 'true') {
      // Calculate bid stats
      const [statsRows] = await pool.execute(`
        SELECT 
          COUNT(*) as total_bids,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_bids,
          COUNT(CASE WHEN status = 'accepted' THEN 1 END) as won_bids,
          CASE 
            WHEN COUNT(*) > 0 THEN 
              (COUNT(CASE WHEN status = 'accepted' THEN 1 END) * 100.0 / COUNT(*))
            ELSE 0 
          END as success_rate
        FROM tender_bids 
        WHERE bidder_id = ?
      `, [currentTransporterId]);
      
      const stats = (statsRows as any[])[0] as BidStats;
      return NextResponse.json(stats);
    }
    
    // Get detailed bid data
    const [rows] = await pool.execute(`
      SELECT 
        b.*,
        t.title as tender_title,
        t.service_type,
        t.deadline,
        t.location
      FROM tender_bids b
      LEFT JOIN tenders t ON b.tender_id = t.id
      WHERE b.bidder_id = ?
      ORDER BY b.submitted_at DESC
    `, [currentTransporterId]);
    
    const bids = rows as BidWithDetails[];
    return NextResponse.json(bids);
  } catch (error) {
    console.error('Error fetching bid data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
