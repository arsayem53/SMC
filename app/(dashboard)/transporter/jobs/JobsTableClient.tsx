"use client"

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Button } from "@/components/ui/Button";
import { TransportJob } from "@/lib/api";

interface JobsTableClientProps {
  jobs: TransportJob[];
}

export default function JobsTableClient({ jobs }: JobsTableClientProps) {
  const columns = [
    {
      key: 'id',
      header: 'Job ID',
      accessor: (job: TransportJob) => job.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'tender_id',
      header: 'Tender',
      accessor: (job: TransportJob) => job.tender_id || 'N/A',
      sortable: true,
      render: (value: number | string) => (
        <span className="font-mono text-sm">{typeof value === 'number' ? `T-${value}` : value}</span>
      )
    },
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (job: TransportJob) => job.crop_type || 'N/A',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'pickup_location',
      header: 'Route',
      accessor: (job: TransportJob) => job.pickup_location,
      sortable: true,
      filterable: true,
      render: (value: string, job: TransportJob) => (
        <div className="text-sm">
          <div className="font-medium">{value}</div>
          <div className="text-gray-500">→ {job.delivery_location}</div>
          {job.distance && (
            <div className="text-xs text-gray-400">{job.distance} km</div>
          )}
        </div>
      )
    },
    {
      key: 'quantity',
      header: 'Quantity',
      accessor: (job: TransportJob) => job.quantity,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">{value.toLocaleString()} kg</span>
      )
    },
    {
      key: 'pickup_date',
      header: 'Pickup Date',
      accessor: (job: TransportJob) => job.pickup_date,
      sortable: true,
      render: (value: string) => (
        <span className="text-sm">{new Date(value).toLocaleDateString()}</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (job: TransportJob) => job.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'completed'
            ? 'bg-green-100 text-green-800'
            : value === 'in_transit'
            ? 'bg-blue-100 text-blue-800'
            : value === 'assigned'
            ? 'bg-yellow-100 text-yellow-800'
            : value === 'pending'
            ? 'bg-gray-100 text-gray-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value.replace('_', ' ')}
        </span>
      )
    },
    {
      key: 'driver_name',
      header: 'Assigned To',
      accessor: (job: TransportJob) => job.driver_name || 'Unassigned',
      sortable: true,
      filterable: true,
      render: (value: string, job: TransportJob) => (
        <div className="text-sm">
          <div className="font-medium">{value}</div>
          {job.vehicle_number && (
            <div className="text-gray-500 font-mono text-xs">{job.vehicle_number}</div>
          )}
        </div>
      )
    },
    {
      key: 'total_payment',
      header: 'Payment',
      accessor: (job: TransportJob) => job.total_payment || 0,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono font-semibold text-green-600">৳{value.toLocaleString()}</span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, job: TransportJob) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="secondary">
            View
          </Button>
          {(job.status === 'assigned' || job.status === 'in_progress') && (
            <Button size="sm">
              Update
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Active Jobs</h2>
        <p className="text-sm text-gray-600">Track and manage your transportation assignments</p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={jobs}
          columns={columns}
          searchPlaceholder="Search jobs by crop type, location, or status..."
          emptyMessage="No active jobs."
        />
      </CardContent>
    </Card>
  );
}
