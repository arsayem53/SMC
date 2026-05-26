"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { AllocationFromDB, useUpdateAllocationMutation } from "@/lib/api";

interface AllocationsTableClientProps {
  allocations: AllocationFromDB[];
  onSellClick?: (allocation: AllocationFromDB) => void;
  onRefresh?: () => void;
}

export function AllocationsTableClient({ 
  allocations, 
  onSellClick,
  onRefresh 
}: AllocationsTableClientProps) {
  const [updatingAllocation, setUpdatingAllocation] = useState<number | null>(null);
  const { addToast } = useToast();
  const [updateAllocation] = useUpdateAllocationMutation();

  const handleStatusUpdate = async (allocationId: number, newStatus: string) => {
    setUpdatingAllocation(allocationId);
    
    try {
      await updateAllocation({
        id: allocationId,
        data: { status: newStatus as 'active' | 'sold_out' | 'expired' }
      }).unwrap();
      
      addToast({ 
        message: `Allocation status updated to ${newStatus}`, 
        type: 'success' 
      });
      onRefresh?.();
    } catch (error: any) {
      addToast({ 
        message: error?.data?.error || "Failed to update allocation status", 
        type: 'error' 
      });
    } finally {
      setUpdatingAllocation(null);
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'ID',
      accessor: (allocation: AllocationFromDB) => allocation.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (allocation: AllocationFromDB) => allocation.crop_type || 'N/A',
      sortable: true,
      searchable: true,
      filterable: true,
    },
    {
      key: 'allocated_quantity',
      header: 'Quantity',
      accessor: (allocation: AllocationFromDB) => allocation.allocated_quantity,
      sortable: true,
      render: (value: number) => `${value.toLocaleString()} units`
    },
    {
      key: 'government_price',
      header: 'Gov. Price',
      accessor: (allocation: AllocationFromDB) => allocation.government_price,
      sortable: true,
      render: (value: number) => `৳${value.toFixed(2)}`
    },
    {
      key: 'max_selling_price',
      header: 'Max Price',
      accessor: (allocation: AllocationFromDB) => allocation.max_selling_price,
      sortable: true,
      render: (value: number) => `৳${value.toFixed(2)}`
    },
    {
      key: 'margin',
      header: 'Margin',
      accessor: (allocation: AllocationFromDB) => {
        const margin = ((allocation.max_selling_price - allocation.government_price) / allocation.government_price) * 100;
        return margin;
      },
      sortable: true,
      render: (value: number) => `${value.toFixed(1)}%`
    },
    {
      key: 'potential_revenue',
      header: 'Potential Revenue',
      accessor: (allocation: AllocationFromDB) => allocation.allocated_quantity * allocation.max_selling_price,
      sortable: true,
      render: (value: number) => `৳${value.toLocaleString()}`
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (allocation: AllocationFromDB) => allocation.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant={
          value === 'active' ? 'success' :
          value === 'sold_out' ? 'info' :
          value === 'expired' ? 'danger' : 'default'
        }>
          {value}
        </Badge>
      )
    },
    {
      key: 'allocation_date',
      header: 'Allocated',
      accessor: (allocation: AllocationFromDB) => allocation.allocation_date,
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, allocation: AllocationFromDB) => (
        <div className="flex space-x-2">
          {allocation.status === 'active' && (
            <>
              <Button
                size="sm"
                onClick={() => onSellClick?.(allocation)}
              >
                Record Sale
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => handleStatusUpdate(allocation.id, 'sold_out')}
                disabled={updatingAllocation === allocation.id}
              >
                {updatingAllocation === allocation.id ? '...' : 'Mark Sold Out'}
              </Button>
            </>
          )}
          {allocation.status === 'sold_out' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleStatusUpdate(allocation.id, 'active')}
              disabled={updatingAllocation === allocation.id}
            >
              {updatingAllocation === allocation.id ? '...' : 'Reactivate'}
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold">All Allocations</h2>
            <p className="text-sm text-gray-600">
              Manage your crop allocations and track sales
            </p>
          </div>
          {onRefresh && (
            <Button variant="secondary" onClick={onRefresh}>
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={allocations}
          columns={columns}
          searchPlaceholder="Search by crop type..."
          emptyMessage="No allocations available"
        />
      </CardContent>
    </Card>
  );
}
