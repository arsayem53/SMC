import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getAuthUser } from "@/lib/utils";
import { RowDataPacket, ResultSetHeader } from "mysql2";

// Individual fleet item management

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'transporter') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { id } = await params;
    const data = await request.json();

    if (data.type === 'vehicle') {
      const {
        vehicle_number,
        vehicle_type,
        capacity,
        status,
        current_location,
        driver_id,
        fuel_efficiency,
        insurance_expiry,
        permit_expiry,
        last_maintenance,
        next_maintenance
      } = data;

      // Verify ownership
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT id FROM transport_vehicles WHERE id = ? AND transporter_id = ?
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Vehicle not found or access denied' }, { status: 404 });
      }

      await pool.execute<ResultSetHeader>(`
        UPDATE transport_vehicles 
        SET vehicle_number = COALESCE(?, vehicle_number),
            vehicle_type = COALESCE(?, vehicle_type),
            capacity = COALESCE(?, capacity),
            status = COALESCE(?, status),
            current_location = COALESCE(?, current_location),
            driver_id = ?,
            fuel_efficiency = COALESCE(?, fuel_efficiency),
            insurance_expiry = COALESCE(?, insurance_expiry),
            permit_expiry = COALESCE(?, permit_expiry),
            last_maintenance = COALESCE(?, last_maintenance),
            next_maintenance = COALESCE(?, next_maintenance)
        WHERE id = ?
      `, [
        vehicle_number, vehicle_type, capacity, status, current_location,
        driver_id || null, fuel_efficiency, insurance_expiry, permit_expiry,
        last_maintenance, next_maintenance, id
      ]);

      return NextResponse.json({ message: 'Vehicle updated successfully' });

    } else if (data.type === 'driver') {
      const {
        name,
        phone,
        status,
        current_location,
        assigned_vehicle_id,
        experience_years,
        license_expiry
      } = data;

      // Verify ownership
      const [ownerCheck] = await pool.execute<RowDataPacket[]>(`
        SELECT id FROM transport_drivers WHERE id = ? AND transporter_id = ?
      `, [id, auth.id]);

      if (ownerCheck.length === 0) {
        return NextResponse.json({ error: 'Driver not found or access denied' }, { status: 404 });
      }

      await pool.execute<ResultSetHeader>(`
        UPDATE transport_drivers 
        SET name = COALESCE(?, name),
            phone = COALESCE(?, phone),
            status = COALESCE(?, status),
            current_location = COALESCE(?, current_location),
            assigned_vehicle_id = ?,
            experience_years = COALESCE(?, experience_years),
            license_expiry = COALESCE(?, license_expiry)
        WHERE id = ?
      `, [
        name, phone, status, current_location,
        assigned_vehicle_id || null, experience_years, license_expiry, id
      ]);

      return NextResponse.json({ message: 'Driver updated successfully' });
    }

    return NextResponse.json({ error: 'Invalid type specified' }, { status: 400 });

  } catch (error) {
    console.error('Fleet Update Error:', error);
    return NextResponse.json({ error: 'Failed to update fleet item' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getAuthUser();
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (auth.role !== 'transporter') {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const { id } = await params;
    const data = await request.json();
    const { type } = data;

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
