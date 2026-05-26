import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAuthUser } from "@/lib/utils";
import { RowDataPacket, ResultSetHeader } from "mysql2";

// Transport Jobs API endpoints

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const transporterId = searchParams.get('transporter_id');
    const status = searchParams.get('status');

    let currentTransporterId = transporterId;
    if (!currentTransporterId && auth.role === 'transporter') {
      currentTransporterId = auth.id.toString();
    }

    if (!currentTransporterId) {
      return NextResponse.json({ error: 'Transporter ID required' }, { status: 400 });
    }

    // Build where clause
    const where: string[] = ['j.transporter_id = ?'];
    const params: (string | number)[] = [currentTransporterId];
    
    if (status) {
      where.push('j.status = ?');
      params.push(status);
    }

    const whereSql = where.join(' AND ');

    // Get jobs with related data
    const [jobs] = await pool.execute<RowDataPacket[]>(`
      SELECT 
        j.*,
        v.vehicle_number,
        d.name as driver_name,
        t.title as tender_title,
        t.service_type
      FROM transport_jobs j
      LEFT JOIN transport_vehicles v ON j.vehicle_id = v.id
      LEFT JOIN transport_drivers d ON j.driver_id = d.id
      LEFT JOIN tenders t ON j.tender_id = t.id
      WHERE ${whereSql}
      ORDER BY j.created_at DESC
    `, params);

    // Get stats
    const [statsResult] = await pool.execute<RowDataPacket[]>(`
      SELECT 
        COUNT(*) as total_jobs,
        COUNT(CASE WHEN j.status IN ('assigned', 'in_transit') THEN 1 END) as active_jobs,
        COUNT(CASE WHEN j.status = 'delivered' THEN 1 END) as completed_jobs,
        COUNT(CASE WHEN j.status = 'delivered' AND j.actual_delivery_date <= j.delivery_date THEN 1 END) as on_time_deliveries,
        SUM(CASE WHEN j.payment_status = 'paid' THEN j.total_payment ELSE 0 END) as total_revenue
      FROM transport_jobs j
      WHERE j.transporter_id = ?
        AND j.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)
    `, [currentTransporterId]);

    const stats = statsResult[0] || {};

    return NextResponse.json({
      jobs,
      stats: {
        active_jobs: stats.active_jobs || 0,
        completed_this_month: stats.completed_jobs || 0,
        on_time_delivery: stats.total_jobs > 0 ? Math.round((stats.on_time_deliveries / stats.total_jobs) * 100) : 0,
        total_revenue: stats.total_revenue || 0
      }
    });

  } catch (error) {
    console.error('Jobs API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const data = await request.json();
    const {
      tender_id,
      pickup_location,
      delivery_location,
      crop_type,
      quantity,
      pickup_date,
      delivery_date,
      pickup_contact,
      delivery_contact,
      distance,
      total_payment,
      special_instructions
    } = data;

    const transporterId = auth.role === 'admin' ? data.transporter_id : auth.id;

    const [result] = await pool.execute<ResultSetHeader>(`
      INSERT INTO transport_jobs 
      (tender_id, transporter_id, pickup_location, delivery_location, crop_type, quantity, 
       pickup_date, delivery_date, pickup_contact, delivery_contact, distance, total_payment, special_instructions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      tender_id || null, 
      transporterId, 
      pickup_location, 
      delivery_location, 
      crop_type || null, 
      quantity, 
      pickup_date, 
      delivery_date || null, 
      pickup_contact || null, 
      delivery_contact || null, 
      distance || null, 
      total_payment || null, 
      special_instructions || null
    ]);

    return NextResponse.json({ message: 'Job created successfully', id: result.insertId });

  } catch (error) {
    console.error('Jobs POST Error:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const data = await request.json();
    const { id, ...updateData } = data;

    if (!id) {
      return NextResponse.json({ error: 'Job ID required' }, { status: 400 });
    }

    // Verify ownership (unless admin)
    if (auth.role === 'transporter') {
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT id FROM transport_jobs WHERE id = ? AND transporter_id = ?
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
      }
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const params: any[] = [];

    const allowedFields = [
      'status', 'vehicle_id', 'driver_id', 'pickup_date', 'delivery_date', 
      'actual_pickup_date', 'actual_delivery_date', 'payment_status', 
      'pickup_contact', 'delivery_contact', 'special_instructions'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        updateFields.push(`${field} = ?`);
        params.push(updateData[field]);
      }
    });

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    params.push(id);

    await pool.execute<ResultSetHeader>(`
      UPDATE transport_jobs 
      SET ${updateFields.join(', ')}
      WHERE id = ?
    `, params);

    return NextResponse.json({ message: 'Job updated successfully' });

  } catch (error) {
    console.error('Jobs PUT Error:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Job ID required' }, { status: 400 });
    }

    // Verify ownership and check if job can be deleted
    let ownershipQuery = `
      SELECT id, status FROM transport_jobs 
      WHERE id = ?
    `;
    const ownershipParams: any[] = [id];

    if (auth.role === 'transporter') {
      ownershipQuery += ' AND transporter_id = ?';
      ownershipParams.push(auth.id);
    }

    const [ownerCheck] = await pool.execute<RowDataPacket[]>(ownershipQuery, ownershipParams);

    if (ownerCheck.length === 0) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    const job = ownerCheck[0];
    if (job.status === 'in_transit' || job.status === 'delivered') {
      return NextResponse.json({ error: 'Cannot delete job that is in transit or delivered' }, { status: 400 });
    }

    await pool.execute(`DELETE FROM transport_jobs WHERE id = ?`, [id]);
    return NextResponse.json({ message: 'Job deleted successfully' });

  } catch (error) {
    console.error('Jobs DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
  }
}
