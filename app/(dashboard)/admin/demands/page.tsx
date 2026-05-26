"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useGetDemandsQuery, useUpdateDemandMutation, useDeleteDemandMutation, type Demand } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import CreateDemandForm from "../parts/CreateDemandForm";

export default function DemandsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Demand Management</h1>
        <p className="text-gray-600 mt-1">Create and monitor crop demands across regions</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Create New Demand</h2>
          </CardHeader>
          <CardContent>
            <CreateDemandForm />
          </CardContent>
        </Card>

        <DemandsTable />
      </div>
    </div>
  );
}

function DemandsTable() {
  const { data: demands = [], isLoading, error } = useGetDemandsQuery({});
  const [updateDemand] = useUpdateDemandMutation();
  const [deleteDemand] = useDeleteDemandMutation();
  const { addToast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Demand>>({});

  const handleEdit = (demand: Demand) => {
    setEditingId(demand.id);
    setEditForm({
      crop_type: demand.crop_type,
      quantity_required: demand.quantity_required,
      deadline: demand.deadline,
      price_per_unit: demand.price_per_unit,
      region: demand.region,
      status: demand.status
    });
  };

  const handleSave = async (id: number) => {
    try {
      await updateDemand({ id, data: editForm }).unwrap();
      addToast({
        type: 'success',
        message: 'Demand updated successfully!'
      });
      setEditingId(null);
      setEditForm({});
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to update demand'
      });
    }
  };

  const handleDelete = async (id: number, crop_type: string) => {
    if (!confirm(`Are you sure you want to delete the demand for ${crop_type}?`)) {
      return;
    }

    try {
      await deleteDemand(id).unwrap();
      addToast({
        type: 'success',
        message: 'Demand deleted successfully!'
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to delete demand'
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
          <h2 className="text-lg font-semibold">All Demands</h2>
          <p className="text-sm text-gray-600">Search, filter, and sort through all demands</p>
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
          <p className="text-red-600">Failed to load demands</p>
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
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>ID</TH>
                <TH>Crop Type</TH>
                <TH>Quantity Required</TH>
                <TH>Region</TH>
                <TH>Deadline</TH>
                <TH>Status</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {demands.map((demand) => {
                const date = new Date(demand.deadline);
                const now = new Date();
                const daysLeft = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                const isEditing = editingId === demand.id;
                
                return (
                  <TR key={demand.id}>
                    <TD>
                      <span className="font-mono text-sm">#{demand.id}</span>
                    </TD>
                    <TD>
                      {isEditing ? (
                        <Input
                          value={editForm.crop_type || ''}
                          onChange={(e) => setEditForm({...editForm, crop_type: e.target.value})}
                          className="w-24"
                        />
                      ) : (
                        <span className="font-medium">{demand.crop_type}</span>
                      )}
                    </TD>
                    <TD>
                      {isEditing ? (
                        <Input
                          type="number"
                          value={editForm.quantity_required || ''}
                          onChange={(e) => setEditForm({...editForm, quantity_required: Number(e.target.value)})}
                          className="w-24"
                        />
                      ) : (
                        demand.quantity_required.toLocaleString()
                      )}
                    </TD>
                    <TD>
                      {isEditing ? (
                        <Input
                          value={editForm.region || ''}
                          onChange={(e) => setEditForm({...editForm, region: e.target.value})}
                          className="w-24"
                        />
                      ) : (
                        demand.region || 'All Regions'
                      )}
                    </TD>
                    <TD>
                      {isEditing ? (
                        <input
                          type="date"
                          value={editForm.deadline?.split('T')[0] || ''}
                          onChange={(e) => setEditForm({...editForm, deadline: e.target.value})}
                          className="h-8 px-2 rounded border border-gray-300 text-sm"
                        />
                      ) : (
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
                      )}
                    </TD>
                    <TD>
                      {isEditing ? (
                        <select
                          value={editForm.status || ''}
                          onChange={(e) => setEditForm({...editForm, status: e.target.value as 'open' | 'closed' | 'fulfilled'})}
                          className="h-8 px-2 rounded border border-gray-300 text-sm"
                        >
                          <option value="open">Open</option>
                          <option value="closed">Closed</option>
                          <option value="fulfilled">Fulfilled</option>
                        </select>
                      ) : (
                        <Badge 
                          variant={
                            demand.status === 'open' ? 'warning' : 
                            demand.status === 'fulfilled' ? 'success' : 
                            'default'
                          }
                        >
                          {demand.status}
                        </Badge>
                      )}
                    </TD>
                    <TD>
                      <div className="flex space-x-2">
                        {isEditing ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleSave(demand.id)}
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
                              onClick={() => handleEdit(demand)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleDelete(demand.id, demand.crop_type)}
                              className="text-red-600 border-red-300 hover:bg-red-50"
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
        {demands.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No demands found. Create your first demand above.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
