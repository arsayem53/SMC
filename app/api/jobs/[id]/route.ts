import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAuthUser } from "@/lib/utils";
import { RowDataPacket, ResultSetHeader } from "mysql2";

// Individual job management

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { id } = await params;

    // Get job details with related data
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
      WHERE j.id = ? AND (j.transporter_id = ? OR ? = 'admin')
    `, [id, auth.id, auth.role]);

    if (jobs.length === 0) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    return NextResponse.json(jobs[0]);

  } catch (error) {
    console.error('Job GET Error:', error);
    return NextResponse.json({ error: 'Failed to fetch job' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { id } = await params;
    const data = await request.json();

    // Verify ownership
    const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
      SELECT id FROM transport_jobs WHERE id = ? AND (transporter_id = ? OR ? = 'admin')
    `, [id, auth.id, auth.role]);

    if (ownerCheck.length === 0) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    const {
      pickup_location,
      delivery_location,
      crop_type,
      quantity,
      pickup_date,
      delivery_date,
      status,
      vehicle_id,
      driver_id,
      actual_pickup_date,
      actual_delivery_date,
      total_payment,
      payment_status,
      pickup_contact,
      delivery_contact,
      special_instructions
    } = data;

    await pool.execute<ResultSetHeader>(`
      UPDATE transport_jobs 
      SET pickup_location = COALESCE(?, pickup_location),
          delivery_location = COALESCE(?, delivery_location),
          crop_type = COALESCE(?, crop_type),
          quantity = COALESCE(?, quantity),
          pickup_date = COALESCE(?, pickup_date),
          delivery_date = COALESCE(?, delivery_date),
          status = COALESCE(?, status),
          vehicle_id = ?,
          driver_id = ?,
          actual_pickup_date = COALESCE(?, actual_pickup_date),
          actual_delivery_date = COALESCE(?, actual_delivery_date),
          total_payment = COALESCE(?, total_payment),
          payment_status = COALESCE(?, payment_status),
          pickup_contact = COALESCE(?, pickup_contact),
          delivery_contact = COALESCE(?, delivery_contact),
          special_instructions = COALESCE(?, special_instructions)
      WHERE id = ?
    `, [
      pickup_location, delivery_location, crop_type, quantity, pickup_date, delivery_date,
      status, vehicle_id || null, driver_id || null, actual_pickup_date, actual_delivery_date,
      total_payment, payment_status, pickup_contact, delivery_contact, special_instructions, id
    ]);

    return NextResponse.json({ message: 'Job updated successfully' });

  } catch (error) {
    console.error('Job Update Error:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { id } = await params;

    // Verify ownership and check if job can be deleted
    const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
      SELECT id, status FROM transport_jobs 
      WHERE id = ? AND (transporter_id = ? OR ? = 'admin')
    `, [id, auth.id, auth.role]);

    if (ownerCheck.length === 0) {
      return NextResponse.json({ error: 'Job not found or access denied' }, { status: 404 });
    }

    if (ownerCheck[0].status === 'in_transit') {
      return NextResponse.json({ error: 'Cannot delete job that is in transit' }, { status: 400 });
    }

    await pool.execute(`DELETE FROM transport_jobs WHERE id = ?`, [id]);
    return NextResponse.json({ message: 'Job deleted successfully' });

  } catch (error) {
    console.error('Job DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
  }
}
