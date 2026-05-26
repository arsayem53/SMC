"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useGetAllocationsQuery, useGetInventoryQuery, useUpdateAllocationMutation, useDeleteAllocationMutation, type AllocationFromDB } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import AllocateForm from "../parts/AllocateForm";

export default function AllocationsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Allocations</h1>
        <p className="text-gray-600 mt-1">Allocate inventory to resellers and track distribution</p>
      </div>

      <div className="grid gap-6">
        <AllocationForm />
        <RecentAllocations />
        <AllocationsSummary />
      </div>
    </div>
  );
}

function AllocationForm() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Create New Allocation</h2>
        <p className="text-sm text-gray-600">Allocate available inventory to resellers</p>
      </CardHeader>
      <CardContent>
        <AllocateForm />
      </CardContent>
    </Card>
  );
}

function RecentAllocations() {
  const { data: allocations = [], isLoading, error } = useGetAllocationsQuery();
  const [updateAllocation] = useUpdateAllocationMutation();
  const [deleteAllocation] = useDeleteAllocationMutation();
  const { addToast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<AllocationFromDB>>({});

  const handleEdit = (allocation: AllocationFromDB) => {
    setEditingId(allocation.id);
    setEditForm({
      allocated_quantity: allocation.allocated_quantity,
      max_selling_price: allocation.max_selling_price,
      status: allocation.status
    });
  };

  const handleSave = async (id: number) => {
    try {
      await updateAllocation({ id, data: editForm }).unwrap();
      addToast({
        type: 'success',
        message: 'Allocation updated successfully!'
      });
      setEditingId(null);
      setEditForm({});
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to update allocation'
      });
    }
  };

  const handleDelete = async (id: number, reseller_name: string, crop_type: string) => {
    if (!confirm(`Are you sure you want to delete the allocation of ${crop_type} to ${reseller_name}?`)) {
      return;
    }

    try {
      await deleteAllocation(id).unwrap();
      addToast({
        type: 'success',
        message: 'Allocation deleted successfully!'
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to delete allocation'
      });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recent Allocations</h2>
          <p className="text-sm text-gray-600">Loading allocations...</p>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recent Allocations</h2>
          <p className="text-sm text-gray-600">Error loading allocations</p>
        </CardHeader>
        <CardContent>
          <div className="text-red-600">Failed to load allocation data</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Recent Allocations</h2>
        <p className="text-sm text-gray-600">Search and manage inventory allocations to resellers</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>ID</TH>
                <TH>Crop Type</TH>
                <TH>Reseller</TH>
                <TH>Quantity</TH>
                <TH>Allocated Date</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {allocations.map((allocation) => {
                const isEditing = editingId === allocation.id;
                
                return (
                <TR key={allocation.id}>
                  <TD>
                    <span className="font-mono text-sm">#{allocation.id}</span>
                  </TD>
                  <TD>
                    <span className="font-medium">{allocation.crop_type || 'Unknown'}</span>
                  </TD>
                  <TD>
                    <span className="font-medium">{allocation.reseller_name || `Reseller ${allocation.reseller_id}`}</span>
                  </TD>
                  <TD>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editForm.allocated_quantity || ''}
                        onChange={(e) => setEditForm({...editForm, allocated_quantity: Number(e.target.value)})}
                        className="w-24"
                      />
                    ) : (
                      `${allocation.allocated_quantity.toLocaleString()}`
                    )}
                  </TD>
                  <TD>
                    {new Date(allocation.allocation_date).toLocaleDateString()}
                  </TD>
                  <TD>
                    {isEditing ? (
                      <select
                        value={editForm.status || ''}
                        onChange={(e) => setEditForm({...editForm, status: e.target.value as 'active' | 'sold_out' | 'expired'})}
                        className="h-8 px-2 rounded border border-gray-300 text-sm"
                      >
                        <option value="active">Active</option>
                        <option value="sold_out">Sold Out</option>
                        <option value="expired">Expired</option>
                      </select>
                    ) : (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        allocation.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : allocation.status === 'sold_out'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {allocation.status}
                      </span>
                    )}
                  </TD>
                  <TD>
                    <div className="flex space-x-2">
                      {isEditing ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleSave(allocation.id)}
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
                            onClick={() => handleEdit(allocation)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDelete(allocation.id, allocation.reseller_name || 'Unknown', allocation.crop_type || 'Unknown')}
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
        {allocations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No allocations found. Create your first allocation above.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AllocationsSummary() {
  const { data: inventoryData, isLoading, error } = useGetInventoryQuery();

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !inventoryData) {
    return (
      <div className="text-center py-8 text-red-600">
        Failed to load inventory data for allocation summary
      </div>
    );
  }

  const availableItems = inventoryData.items.filter(item => item.status === 'in_storage');
  const allocatedItems = inventoryData.items.filter(item => item.status === 'allocated');

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Allocation Overview</h2>
          <p className="text-sm text-gray-600">Current allocation status</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium text-green-800">Available for Allocation</p>
                <p className="text-sm text-green-600">{availableItems.length} inventory items</p>
              </div>
              <div className="text-2xl font-bold text-green-600">
                {availableItems.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}
              </div>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium text-blue-800">Currently Allocated</p>
                <p className="text-sm text-blue-600">{allocatedItems.length} inventory items</p>
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {allocatedItems.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Allocation by Crop Type</h2>
          <p className="text-sm text-gray-600">Available quantities by crop</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {inventoryData.summary.map((item, idx) => {
              const availableForCrop = availableItems
                .filter(inv => inv.crop_type === item.crop_type)
                .reduce((sum, inv) => sum + inv.quantity, 0);
              
              return (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="font-medium">{item.crop_type}</p>
                    <p className="text-sm text-gray-600">{item.lot_count} lots</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{availableForCrop.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">available</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
