"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useGetInventoryQuery, type InventoryItem } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

type InventorySummary = {
  crop_type: string;
  total_quantity: number;
  lot_count: number;
};

export default function InventoryPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Inventory Management
        </h1>
        <p className="text-gray-600 mt-1">
          Monitor and manage crop inventory across all facilities
        </p>
      </div>

      <div className="grid gap-6">
        <InventorySummary />
        <InventoryDetails />
      </div>
    </div>
  );
}

function InventorySummary() {
  const { data: inventoryData, isLoading, error } = useGetInventoryQuery();
  
  // Safely extract data from the InventoryResponse structure
  const data = inventoryData?.items || [];
  
  // Calculate summary from inventory data
  const summary: InventorySummary[] = data.reduce((acc: InventorySummary[], item) => {
    const existing = acc.find(s => s.crop_type === item.crop_type);
    if (existing) {
      existing.total_quantity += item.quantity;
      existing.lot_count += 1;
    } else {
      acc.push({
        crop_type: item.crop_type,
        total_quantity: item.quantity,
        lot_count: 1
      });
    }
    return acc;
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Inventory Summary</h2>
          <p className="text-sm text-gray-600">
            Overview of all crop types in inventory
          </p>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-100 p-4 rounded-lg border h-20"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load inventory summary</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Inventory Summary</h2>
        <p className="text-sm text-gray-600">
          Overview of all crop types in inventory
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {summary.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border"
            >
              <h3 className="font-medium text-gray-900">{item.crop_type}</h3>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {item.total_quantity.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">{item.lot_count} lots</p>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>Crop Type</TH>
                <TH>Total Quantity</TH>
                <TH>Number of Lots</TH>
              </TR>
            </THead>
            <TBody>
              {summary.map((item, idx) => (
                <TR key={idx}>
                  <TD>
                    <span className="font-medium">{item.crop_type}</span>
                  </TD>
                  <TD>{item.total_quantity.toLocaleString()}</TD>
                  <TD>{item.lot_count}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function InventoryDetails() {
  const { data: inventoryData, isLoading, error } = useGetInventoryQuery();
  const { addToast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<InventoryItem>>({});
  
  // Safely extract data from the InventoryResponse structure
  const data = inventoryData?.items || [];

  const handleEdit = (item: InventoryItem) => {
    setEditingId(item.id);
    setEditForm({
      crop_type: item.crop_type,
      quantity: item.quantity,
      unit: item.unit,
      storage_location: item.storage_location,
      status: item.status
    });
  };

  const handleSave = async (id: number) => {
    // Note: This would need a proper updateInventory mutation
    addToast({
      type: 'info',
      message: 'Inventory update functionality needs to be implemented in the API'
    });
    setEditingId(null);
    setEditForm({});
  };

  const handleDelete = async (id: number, crop_type: string) => {
    if (!confirm(`Are you sure you want to delete ${crop_type} inventory item?`)) {
      return;
    }

    // Note: This would need a proper deleteInventory mutation
    addToast({
      type: 'info',
      message: 'Inventory delete functionality needs to be implemented in the API'
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Detailed Inventory</h2>
          <p className="text-sm text-gray-600">
            Search and filter through individual inventory items
          </p>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load inventory details</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Detailed Inventory</h2>
        <p className="text-sm text-gray-600">
          Search and filter through individual inventory items
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>ID</TH>
                <TH>Crop Type</TH>
                <TH>Quantity</TH>
                <TH>Unit</TH>
                <TH>Farmer</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {data.map((item: InventoryItem) => {
                const isEditing = editingId === item.id;
                
                return (
                <TR key={item.id}>
                  <TD>
                    <span className="font-mono text-sm">#{item.id}</span>
                  </TD>
                  <TD>
                    {isEditing ? (
                      <Input
                        value={editForm.crop_type || ''}
                        onChange={(e) => setEditForm({...editForm, crop_type: e.target.value})}
                        className="w-24"
                      />
                    ) : (
                      <span className="font-medium">{item.crop_type}</span>
                    )}
                  </TD>
                  <TD>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editForm.quantity || ''}
                        onChange={(e) => setEditForm({...editForm, quantity: Number(e.target.value)})}
                        className="w-20"
                      />
                    ) : (
                      item.quantity.toLocaleString()
                    )}
                  </TD>
                  <TD>
                    {isEditing ? (
                      <Input
                        value={editForm.unit || ''}
                        onChange={(e) => setEditForm({...editForm, unit: e.target.value})}
                        className="w-16"
                      />
                    ) : (
                      item.unit
                    )}
                  </TD>
                  <TD>{item.farmer_name || "Unknown"}</TD>
                  <TD>
                    {isEditing ? (
                      <select
                        value={editForm.status || ''}
                        onChange={(e) => setEditForm({...editForm, status: e.target.value as 'in_storage' | 'allocated' | 'sold'})}
                        className="h-8 px-2 rounded border border-gray-300 text-sm"
                      >
                        <option value="in_storage">In Storage</option>
                        <option value="allocated">Allocated</option>
                        <option value="sold">Sold</option>
                      </select>
                    ) : (
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === "in_storage"
                            ? "bg-green-100 text-green-800"
                            : item.status === "allocated"
                            ? "bg-blue-100 text-blue-800"
                            : item.status === "sold"
                            ? "bg-gray-100 text-gray-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    )}
                  </TD>
                  <TD>
                    <div className="flex space-x-2">
                      {isEditing ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleSave(item.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleCancel}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleEdit(item)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDelete(item.id, item.crop_type)}
                            className="text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </TD>
                </TR>
                );
              })}
            </TBody>
          </Table>
        </div>
        {data.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No inventory items found.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
