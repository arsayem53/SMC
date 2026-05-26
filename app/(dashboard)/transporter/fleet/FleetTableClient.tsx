"use client"

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Button } from "@/components/ui/Button";

type Vehicle = {
  id: number;
  vehicle_number: string;
  vehicle_type: string;
  capacity: number;
  status: string;
  location?: string;
  last_maintenance?: string;
};

type Driver = {
  id: number;
  name: string;
  license_number: string;
  phone: string;
  status: string;
  experience_years?: number;
  current_location?: string;
};

interface FleetTableClientProps {
  vehicles: Vehicle[];
  drivers: Driver[];
}

export function FleetTableClient({ vehicles, drivers }: FleetTableClientProps) {
  const vehicleColumns = [
    {
      key: 'vehicle_number',
      header: 'Vehicle Number',
      accessor: (vehicle: Vehicle) => vehicle.vehicle_number,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-mono font-medium">{value}</span>
      )
    },
    {
      key: 'vehicle_type',
      header: 'Type',
      accessor: (vehicle: Vehicle) => vehicle.vehicle_type,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'capacity',
      header: 'Capacity',
      accessor: (vehicle: Vehicle) => vehicle.capacity,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">{value.toLocaleString()} kg</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (vehicle: Vehicle) => vehicle.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'available'
            ? 'bg-green-100 text-green-800'
            : value === 'in_transit'
            ? 'bg-blue-100 text-blue-800'
            : value === 'maintenance'
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'location',
      header: 'Current Location',
      accessor: (vehicle: Vehicle) => vehicle.location || 'Unknown',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    }
  ];

  const driverColumns = [
    {
      key: 'name',
      header: 'Driver Name',
      accessor: (driver: Driver) => driver.name,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'license_number',
      header: 'License',
      accessor: (driver: Driver) => driver.license_number,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-mono text-sm">{value}</span>
      )
    },
    {
      key: 'phone',
      header: 'Phone',
      accessor: (driver: Driver) => driver.phone,
      sortable: true,
      render: (value: string) => (
        <span className="font-mono">{value}</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (driver: Driver) => driver.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'available'
            ? 'bg-green-100 text-green-800'
            : value === 'assigned'
            ? 'bg-blue-100 text-blue-800'
            : value === 'off_duty'
            ? 'bg-yellow-100 text-yellow-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'experience_years',
      header: 'Experience',
      accessor: (driver: Driver) => driver.experience_years || 0,
      sortable: true,
      render: (value: number) => (
        <span className="text-sm">{value} years</span>
      )
    },
    {
      key: 'current_location',
      header: 'Location',
      accessor: (driver: Driver) => driver.current_location || 'Unknown',
      sortable: true,
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Vehicle Fleet</h2>
          <p className="text-sm text-gray-600">Manage your transportation vehicles</p>
        </CardHeader>
        <CardContent>
          <EnhancedTable
            data={vehicles}
            columns={vehicleColumns}
            searchPlaceholder="Search vehicles by number, type, or status..."
            emptyMessage="No vehicles in fleet."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Driver Management</h2>
          <p className="text-sm text-gray-600">Manage your driver roster</p>
        </CardHeader>
        <CardContent>
          <EnhancedTable
            data={drivers}
            columns={driverColumns}
            searchPlaceholder="Search drivers by name, license, or status..."
            emptyMessage="No drivers registered."
          />
        </CardContent>
      </Card>
    </div>
  );
}
