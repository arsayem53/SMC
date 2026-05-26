"use client"

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { SaleWithDetails, useUpdateSaleStatusMutation } from "@/lib/api";

interface SalesTableClientProps {
  sales: SaleWithDetails[];
}

export function SalesTableClient({ sales }: SalesTableClientProps) {
  const [updatingSale, setUpdatingSale] = useState<number | null>(null);
  const { addToast } = useToast();
  const [updateSaleStatus] = useUpdateSaleStatusMutation();

  const handleStatusUpdate = async (saleId: number, statusType: 'payment' | 'delivery', newStatus: string) => {
    setUpdatingSale(saleId);
    
    try {
      const updateData = statusType === 'payment' 
        ? { payment_status: newStatus }
        : { delivery_status: newStatus };
        
      await updateSaleStatus({
        id: saleId,
        ...updateData
      }).unwrap();
      
      addToast({ 
        message: `${statusType === 'payment' ? 'Payment' : 'Delivery'} status updated successfully!`, 
        type: 'success' 
      });
    } catch (error: any) {
      addToast({ 
        message: error?.data?.error || `Failed to update ${statusType} status`, 
        type: 'error' 
      });
    } finally {
      setUpdatingSale(null);
    }
  };
  const columns = [
    {
      key: 'id',
      header: 'Sale ID',
      accessor: (sale: SaleWithDetails) => sale.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'customer',
      header: 'Customer',
      accessor: (sale: SaleWithDetails) => sale.customer_name || `Customer ${sale.customer_id}`,
      sortable: true,
      searchable: true,
    },
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (sale: SaleWithDetails) => sale.crop_type,
      sortable: true,
      searchable: true,
      filterable: true,
    },
    {
      key: 'quantity',
      header: 'Quantity',
      accessor: (sale: SaleWithDetails) => sale.quantity,
      sortable: true,
      filterable: true,
      render: (value: number) => `${value} units`
    },
    {
      key: 'unit_price',
      header: 'Unit Price',
      accessor: (sale: SaleWithDetails) => sale.unit_price,
      sortable: true,
      render: (value: number) => `৳${value.toFixed(2)}`
    },
    {
      key: 'total_amount',
      header: 'Total Amount',
      accessor: (sale: SaleWithDetails) => sale.total_amount,
      sortable: true,
      render: (value: number) => `৳${value.toLocaleString()}`
    },
    {
      key: 'payment_status',
      header: 'Payment',
      accessor: (sale: SaleWithDetails) => sale.payment_status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant={
          value === 'paid' ? 'success' :
          value === 'pending' ? 'warning' : 'danger'
        }>
          {value}
        </Badge>
      )
    },
    {
      key: 'delivery_status',
      header: 'Delivery',
      accessor: (sale: SaleWithDetails) => sale.delivery_status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant={
          value === 'delivered' ? 'success' :
          value === 'in_transit' ? 'info' :
          value === 'pending' ? 'warning' : 'danger'
        }>
          {value}
        </Badge>
      )
    },
    {
      key: 'created_at',
      header: 'Sale Date',
      accessor: (sale: SaleWithDetails) => sale.created_at,
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, sale: SaleWithDetails) => (
        <div className="flex space-x-2">
          {sale.payment_status === 'pending' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleStatusUpdate(sale.id, 'payment', 'paid')}
              disabled={updatingSale === sale.id}
            >
              {updatingSale === sale.id ? '...' : 'Mark Paid'}
            </Button>
          )}
          {sale.delivery_status === 'pending' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleStatusUpdate(sale.id, 'delivery', 'delivered')}
              disabled={updatingSale === sale.id}
            >
              {updatingSale === sale.id ? '...' : 'Mark Delivered'}
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Recent Sales</h2>
        <p className="text-sm text-gray-600">Track and manage your sales transactions</p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={sales}
          columns={columns}
          searchPlaceholder="Search sales by customer, crop type, or status..."
          emptyMessage="No sales found."
        />
      </CardContent>
    </Card>
  );
}
