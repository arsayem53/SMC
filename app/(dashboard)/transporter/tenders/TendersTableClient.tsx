"use client"

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Button } from "@/components/ui/Button";

type Tender = {
  id: number;
  title: string;
  service_type: string;
  pickup_location: string;
  delivery_location: string;
  estimated_distance: number;
  cargo_weight: number;
  budget_range: number;
  deadline: string;
  requirements: string;
  status: string;
  posted_date: string;
  bids_count: number;
};

interface TendersTableClientProps {
  tenders: Tender[];
}

export function TendersTableClient({ tenders }: TendersTableClientProps) {
  const columns = [
    {
      key: 'id',
      header: 'ID',
      accessor: (tender: Tender) => tender.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'title',
      header: 'Title',
      accessor: (tender: Tender) => tender.title,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'service_type',
      header: 'Service Type',
      accessor: (tender: Tender) => tender.service_type,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{value}</span>
      )
    },
    {
      key: 'route',
      header: 'Route',
      accessor: (tender: Tender) => `${tender.pickup_location} → ${tender.delivery_location}`,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    },
    {
      key: 'estimated_distance',
      header: 'Distance (km)',
      accessor: (tender: Tender) => tender.estimated_distance,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">{value.toLocaleString()}</span>
      )
    },
    {
      key: 'cargo_weight',
      header: 'Weight (kg)',
      accessor: (tender: Tender) => tender.cargo_weight,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">{value.toLocaleString()}</span>
      )
    },
    {
      key: 'budget_range',
      header: 'Budget',
      accessor: (tender: Tender) => tender.budget_range,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono font-semibold">৳{value.toLocaleString()}</span>
      )
    },
    {
      key: 'deadline',
      header: 'Deadline',
      accessor: (tender: Tender) => tender.deadline,
      sortable: true,
      render: (value: string) => {
        const deadline = new Date(value);
        const now = new Date();
        const hoursLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60));
        
        return (
          <div>
            <div className="font-medium">{deadline.toLocaleDateString()}</div>
            <div className={`text-xs ${hoursLeft < 24 ? 'text-red-600' : hoursLeft < 48 ? 'text-yellow-600' : 'text-gray-500'}`}>
              {hoursLeft > 0 ? `${hoursLeft}h left` : 'Expired'}
            </div>
          </div>
        );
      }
    },
    {
      key: 'bids_count',
      header: 'Bids',
      accessor: (tender: Tender) => tender.bids_count,
      sortable: true,
      render: (value: number) => (
        <span className="text-sm">{value} bids</span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, tender: Tender) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="secondary">
            View Details
          </Button>
          {tender.status === 'active' && (
            <Button size="sm">
              Place Bid
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Available Tenders</h2>
        <p className="text-sm text-gray-600">Search and filter transportation contracts</p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={tenders}
          columns={columns}
          searchPlaceholder="Search tenders by title, route, or service type..."
          emptyMessage="No active tenders found."
        />
      </CardContent>
    </Card>
  );
}
