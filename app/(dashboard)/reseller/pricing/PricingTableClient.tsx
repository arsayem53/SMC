"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { 
  PriceEntryWithCompliance, 
  useGetPricingDataQuery, 
  useUpdatePriceMutation 
} from "@/lib/api";

interface PricingTableClientProps {
  prices: PriceEntryWithCompliance[];
}

export function PricingTableClient({ prices }: PricingTableClientProps) {
  const [editingPrice, setEditingPrice] = useState<number | null>(null);
  const [newPrice, setNewPrice] = useState<string>("");
  const { addToast } = useToast();
  
  const [updatePrice, { isLoading: isUpdating }] = useUpdatePriceMutation();
  const { refetch } = useGetPricingDataQuery({});

  const handleUpdatePrice = async (allocationId: number, maxPrice: number) => {
    const priceValue = parseFloat(newPrice);
    
    if (isNaN(priceValue) || priceValue <= 0) {
      addToast({ message: "Please enter a valid price", type: 'error' });
      return;
    }
    
    if (priceValue > maxPrice) {
      addToast({ message: `Price cannot exceed maximum allowed price of ৳${maxPrice}`, type: 'error' });
      return;
    }

    try {
      await updatePrice({
        allocation_id: allocationId,
        max_selling_price: priceValue
      }).unwrap();
      
      addToast({ message: "Price updated successfully!", type: 'success' });
      setEditingPrice(null);
      setNewPrice("");
      refetch();
    } catch (error: any) {
      addToast({ 
        message: error?.data?.error || "Failed to update price", 
        type: 'error' 
      });
    }
  };

  const handleEditClick = (priceEntry: PriceEntryWithCompliance) => {
    setEditingPrice(priceEntry.id);
    setNewPrice(priceEntry.current_price.toString());
  };

  const handleCancelEdit = () => {
    setEditingPrice(null);
    setNewPrice("");
  };

  const columns = [
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (price: PriceEntryWithCompliance) => price.crop_type,
      sortable: true,
      searchable: true,
      filterable: true,
    },
    {
      key: 'current_price',
      header: 'Current Price',
      accessor: (price: PriceEntryWithCompliance) => price.current_price,
      sortable: true,
      render: (value: number, price: PriceEntryWithCompliance) => {
        if (editingPrice === price.id) {
          return (
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-24"
                step="0.01"
                min="0"
              />
              <Button
                size="sm"
                onClick={() => handleUpdatePrice(price.id, price.max_allowed_price)}
                disabled={isUpdating}
              >
                {isUpdating ? "..." : "✓"}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleCancelEdit}
              >
                ✕
              </Button>
            </div>
          );
        }
        return `৳${value.toFixed(2)}`;
      }
    },
    {
      key: 'max_allowed_price',
      header: 'Max Allowed',
      accessor: (price: PriceEntryWithCompliance) => price.max_allowed_price,
      sortable: true,
      render: (value: number) => `৳${value.toFixed(2)}`
    },
    {
      key: 'market_price',
      header: 'Market Price',
      accessor: (price: PriceEntryWithCompliance) => price.market_price,
      sortable: true,
      render: (value: number) => `৳${value.toFixed(2)}`
    },
    {
      key: 'margin_percentage',
      header: 'Margin %',
      accessor: (price: PriceEntryWithCompliance) => price.margin_percentage,
      sortable: true,
      render: (value: number) => `${value.toFixed(1)}%`
    },
    {
      key: 'compliance_status',
      header: 'Compliance',
      accessor: (price: PriceEntryWithCompliance) => price.compliance_status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant={
          value === 'compliant' ? 'success' :
          value === 'warning' ? 'warning' : 'danger'
        }>
          {value}
        </Badge>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (price: PriceEntryWithCompliance) => price.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant={value === 'active' ? 'success' : 'default'}>
          {value}
        </Badge>
      )
    },
    {
      key: 'last_updated',
      header: 'Last Updated',
      accessor: (price: PriceEntryWithCompliance) => price.last_updated,
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString()
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, price: PriceEntryWithCompliance) => (
        <div className="flex space-x-2">
          {editingPrice === price.id ? null : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => handleEditClick(price)}
              disabled={price.status !== 'active'}
            >
              Edit Price
            </Button>
          )}
        </div>
      )
    }
  ];

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold">Pricing Management</h2>
              <p className="text-sm text-gray-600">
                Manage your crop prices and monitor compliance
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <EnhancedTable
            data={prices}
            columns={columns}
            searchPlaceholder="Search by crop type..."
            emptyMessage="No pricing data available"
          />
        </CardContent>
      </Card>
    </>
  );
}
