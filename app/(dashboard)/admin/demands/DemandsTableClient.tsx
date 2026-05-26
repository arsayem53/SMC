"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { useGetDemandsQuery, type Demand } from "@/lib/api";

export default function DemandsTableClient() {
  const { data: demands = [], isLoading, error } = useGetDemandsQuery({});

  const columns = [
    {
      key: 'id',
      header: 'ID',
      accessor: (demand: Demand) => demand.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (demand: Demand) => demand.crop_type,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'quantity_required',
      header: 'Quantity Required',
      accessor: (demand: Demand) => demand.quantity_required,
      sortable: true,
      render: (value: number) => value.toLocaleString()
    },
    {
      key: 'region',
      header: 'Region',
      accessor: (demand: Demand) => demand.region || 'All Regions',
      sortable: true,
      filterable: true
    },
    {
      key: 'deadline',
      header: 'Deadline',
      accessor: (demand: Demand) => demand.deadline,
      sortable: true,
      render: (value: string) => {
        const date = new Date(value);
        const now = new Date();
        const daysLeft = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        return (
          <div>
            <div className="font-medium">{date.toLocaleDateString()}</div>
            <div className={`text-xs ${
              daysLeft < 0 ? 'text-red-600' : 
              daysLeft <= 3 ? 'text-orange-600' : 
              'text-gray-500'
            }`}>
              {daysLeft < 0 ? 'Overdue' : 
               daysLeft === 0 ? 'Due today' : 
               `${daysLeft} days left`}
            </div>
          </div>
        );
      }
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (demand: Demand) => demand.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'pending' 
            ? 'bg-yellow-100 text-yellow-800'
            : value === 'fulfilled'
            ? 'bg-green-100 text-green-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {value}
        </span>
      )
    }
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">All Demands</h2>
          <p className="text-sm text-gray-600">Search, filter, and sort through all demands</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-gray-500">Loading demands...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">All Demands</h2>
          <p className="text-sm text-gray-600">Search, filter, and sort through all demands</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-red-500">Failed to load demands. Please try again.</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">All Demands</h2>
        <p className="text-sm text-gray-600">Search, filter, and sort through all demands</p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={demands}
          columns={columns}
          searchPlaceholder="Search demands by crop type, region, or status..."
          emptyMessage="No demands found. Create your first demand above."
        />
      </CardContent>
    </Card>
  );
}
