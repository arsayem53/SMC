import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireRole, getAuthUser } from "@/lib/utils";
import { RowDataPacket, ResultSetHeader } from "mysql2";

// Fleet API endpoints for transporters

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter' && auth.role !== 'admin') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const transporterId = searchParams.get('transporter_id');

    let currentTransporterId = transporterId;
    if (!currentTransporterId && auth.role === 'transporter') {
      currentTransporterId = auth.id.toString();
    }

    if (!currentTransporterId) {
      return NextResponse.json({ error: 'Transporter ID required' }, { status: 400 });
    }

    // Get vehicles
    const [vehicles] = await pool.execute<RowDataPacket[]>(`
      SELECT v.*, d.name as driver_name
      FROM transport_vehicles v
      LEFT JOIN transport_drivers d ON v.driver_id = d.id
      WHERE v.transporter_id = ?
      ORDER BY v.created_at DESC
    `, [currentTransporterId]);

    // Get drivers
    const [drivers] = await pool.execute<RowDataPacket[]>(`
      SELECT d.*, v.vehicle_number as assigned_vehicle_number
      FROM transport_drivers d
      LEFT JOIN transport_vehicles v ON d.assigned_vehicle_id = v.id
      WHERE d.transporter_id = ?
      ORDER BY d.created_at DESC
    `, [currentTransporterId]);

    return NextResponse.json({
      vehicles,
      drivers,
      stats: {
        total_vehicles: vehicles.length,
        active_vehicles: vehicles.filter((v: any) => v.status === 'available' || v.status === 'in_transit').length,
        total_drivers: drivers.length,
        available_drivers: drivers.filter((d: any) => d.status === 'available').length,
        maintenance_due: vehicles.filter((v: any) => v.next_maintenance && new Date(v.next_maintenance) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length
      }
    });

  } catch (error) {
    console.error('Fleet API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch fleet data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const data = await request.json();

    if (data.type === 'vehicle') {
      const {
        vehicle_number,
        vehicle_type,
        capacity,
        current_location,
        fuel_efficiency,
        insurance_expiry,
        permit_expiry
      } = data;

      const [result] = await pool.execute<ResultSetHeader>(`
        INSERT INTO transport_vehicles 
        (transporter_id, vehicle_number, vehicle_type, capacity, current_location, fuel_efficiency, insurance_expiry, permit_expiry)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [auth.id, vehicle_number, vehicle_type, capacity, current_location || null, fuel_efficiency || null, insurance_expiry || null, permit_expiry || null]);

      return NextResponse.json({ message: 'Vehicle added successfully', id: result.insertId });

    } else if (data.type === 'driver') {
      const {
        name,
        license_number,
        phone,
        experience_years,
        license_expiry
      } = data;

      const [result] = await pool.execute<ResultSetHeader>(`
        INSERT INTO transport_drivers 
        (transporter_id, name, license_number, phone, experience_years, license_expiry)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [auth.id, name, license_number, phone, experience_years || 0, license_expiry || null]);

      return NextResponse.json({ message: 'Driver added successfully', id: result.insertId });
    }

    return NextResponse.json({ error: 'Invalid type specified' }, { status: 400 });

  } catch (error) {
    console.error('Fleet POST Error:', error);
    return NextResponse.json({ error: 'Failed to add fleet item' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const data = await request.json();

    if (data.type === 'vehicle' && data.id) {
      const { id, status, current_location, driver_id, last_maintenance, next_maintenance } = data;

      // Verify ownership
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT id FROM transport_vehicles WHERE id = ? AND transporter_id = ?
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Vehicle not found or access denied' }, { status: 404 });
      }

      await pool.execute<ResultSetHeader>(`
        UPDATE transport_vehicles 
        SET status = COALESCE(?, status),
            current_location = COALESCE(?, current_location),
            driver_id = ?,
            last_maintenance = COALESCE(?, last_maintenance),
            next_maintenance = COALESCE(?, next_maintenance)
        WHERE id = ?
      `, [status, current_location, driver_id || null, last_maintenance, next_maintenance, id]);

      return NextResponse.json({ message: 'Vehicle updated successfully' });

    } else if (data.type === 'driver' && data.id) {
      const { id, status, current_location, assigned_vehicle_id } = data;

      // Verify ownership
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT id FROM transport_drivers WHERE id = ? AND transporter_id = ?
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Driver not found or access denied' }, { status: 404 });
      }

      await pool.execute<ResultSetHeader>(`
        UPDATE transport_drivers 
        SET status = COALESCE(?, status),
            current_location = COALESCE(?, current_location),
            assigned_vehicle_id = ?
        WHERE id = ?
      `, [status, current_location, assigned_vehicle_id || null, id]);

      return NextResponse.json({ message: 'Driver updated successfully' });
    }

    return NextResponse.json({ error: 'Invalid type or missing ID' }, { status: 400 });

  } catch (error) {
    console.error('Fleet PUT Error:', error);
    return NextResponse.json({ error: 'Failed to update fleet item' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    if (auth.role !== 'transporter') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const id = searchParams.get('id');

    if (!type || !id) {
      return NextResponse.json({ error: 'Type and ID required' }, { status: 400 });
    }

    if (type === 'vehicle') {
      // Verify ownership and check if vehicle is in use
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT v.id, v.status, COUNT(j.id) as active_jobs
        FROM transport_vehicles v
        LEFT JOIN transport_jobs j ON v.id = j.vehicle_id AND j.status IN ('assigned', 'in_transit')
        WHERE v.id = ? AND v.transporter_id = ?
        GROUP BY v.id
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Vehicle not found or access denied' }, { status: 404 });
      }

      if (ownerCheck[0].active_jobs > 0) {
        return NextResponse.json({ error: 'Cannot delete vehicle with active jobs' }, { status: 400 });
      }

      await pool.execute(`DELETE FROM transport_vehicles WHERE id = ?`, [id]);
      return NextResponse.json({ message: 'Vehicle deleted successfully' });

    } else if (type === 'driver') {
      // Verify ownership and check if driver is assigned
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT d.id, d.status, COUNT(j.id) as active_jobs
        FROM transport_drivers d
        LEFT JOIN transport_jobs j ON d.id = j.driver_id AND j.status IN ('assigned', 'in_transit')
        WHERE d.id = ? AND d.transporter_id = ?
        GROUP BY d.id
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Driver not found or access denied' }, { status: 404 });
      }

      if (ownerCheck[0].active_jobs > 0) {
        return NextResponse.json({ error: 'Cannot delete driver with active jobs' }, { status: 400 });
      }

      await pool.execute(`DELETE FROM transport_drivers WHERE id = ?`, [id]);
      return NextResponse.json({ message: 'Driver deleted successfully' });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });

  } catch (error) {
    console.error('Fleet DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete fleet item' }, { status: 500 });
  }
}
