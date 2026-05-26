"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetPurchasesQuery, useUpdatePurchaseMutation, useDeletePurchaseMutation } from "@/lib/api";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function MyPurchasesPage() {
  const { data: purchases = [], isLoading, error } = useGetPurchasesQuery({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ quantity: "", unit_price: "" });
  
  const [updatePurchase, { isLoading: isUpdating }] = useUpdatePurchaseMutation();
  const [deletePurchase, { isLoading: isDeleting }] = useDeletePurchaseMutation();
  const [success, setSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const startEditing = (purchase: any) => {
    setEditingId(purchase.id);
    setEditForm({
      quantity: String(purchase.quantity),
      unit_price: String(purchase.unit_price)
    });
    setSuccess(null);
    setActionError(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({ quantity: "", unit_price: "" });
    setActionError(null);
  };

  const handleUpdate = async (id: number) => {
    try {
      await updatePurchase({
        id,
        quantity: Number(editForm.quantity),
        unit_price: Number(editForm.unit_price)
      }).unwrap();
      
      setEditingId(null);
      setSuccess("Purchase updated successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setActionError("Failed to update purchase. Please try again.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this purchase? This action cannot be undone.")) {
      return;
    }
    
    try {
      await deletePurchase(id).unwrap();
      setSuccess("Purchase cancelled successfully!");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setActionError("Failed to cancel purchase. It may be too old to cancel (>24 hours).");
    }
  };

  const isRecentPurchase = (createdAt: string) => {
    const purchaseDate = new Date(createdAt);
    const now = new Date();
    const hoursDiff = (now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 24;
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Purchases</h1>
        <p className="text-gray-600 mt-1">Track your purchase history and manage recent orders</p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="text-green-500 mr-2">✓</div>
            <div>{success}</div>
          </div>
        </div>
      )}

      {actionError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="text-red-500 mr-2">✗</div>
            <div>{actionError}</div>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Purchase History</h2>
          <p className="text-sm text-gray-600">Your completed transactions (recent purchases can be edited within 24 hours)</p>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="animate-pulse">
              <div className="h-64 bg-gray-100 rounded"></div>
            </div>
          )}

          {error && (
            <div className="text-red-600 bg-red-50 p-4 rounded-lg">
              Failed to load purchase history
            </div>
          )}

          {!isLoading && !error && (
            <div className="overflow-x-auto">
              <Table>
                <THead>
                  <TR>
                    <TH>Purchase ID</TH>
                    <TH>Date</TH>
                    <TH>Reseller</TH>
                    <TH>Crop Type</TH>
                    <TH>Quantity</TH>
                    <TH>Unit Price</TH>
                    <TH>Total Amount</TH>
                    <TH>Actions</TH>
                  </TR>
                </THead>
                <TBody>
                  {purchases.map((purchase) => {
                    const isEditing = editingId === purchase.id;
                    const isRecent = isRecentPurchase(purchase.created_at);
                    
                    return (
                      <TR key={purchase.id}>
                        <TD>
                          <span className="font-mono text-sm">#{purchase.id}</span>
                        </TD>
                        <TD>
                          <div className="text-sm">
                            <div>{purchase.created_at 
                              ? new Date(purchase.created_at).toLocaleDateString() 
                              : 'Recently'}
                            </div>
                            {isRecent && (
                              <div className="text-xs text-green-600">Editable</div>
                            )}
                          </div>
                        </TD>
                        <TD>
                          <span className="font-medium">{purchase.reseller_name || 'Unknown'}</span>
                        </TD>
                        <TD>
                          <span className="font-medium">{purchase.crop_type || 'N/A'}</span>
                        </TD>
                        <TD>
                          {isEditing ? (
                            <Input
                              type="number"
                              min="1"
                              value={editForm.quantity}
                              onChange={(e) => setEditForm({...editForm, quantity: e.target.value})}
                              className="w-20"
                            />
                          ) : (
                            <span>{purchase.quantity} units</span>
                          )}
                        </TD>
                        <TD>
                          {isEditing ? (
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              value={editForm.unit_price}
                              onChange={(e) => setEditForm({...editForm, unit_price: e.target.value})}
                              className="w-24"
                            />
                          ) : (
                            <span className="font-medium text-green-600">
                              ৳{Number(purchase.unit_price).toFixed(2)}
                            </span>
                          )}
                        </TD>
                        <TD>
                          <span className="font-semibold text-green-700">
                            {isEditing 
                              ? `৳${(Number(editForm.quantity) * Number(editForm.unit_price)).toFixed(2)}`
                              : `৳${Number(purchase.total_amount).toFixed(2)}`
                            }
                          </span>
                        </TD>
                        <TD>
                          <div className="flex gap-2">
                            {isRecent && (
                              <>
                                {isEditing ? (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => handleUpdate(purchase.id)}
                                      disabled={isUpdating}
                                      className="text-xs"
                                    >
                                      {isUpdating ? 'Saving...' : 'Save'}
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={cancelEditing}
                                      className="text-xs"
                                    >
                                      Cancel
                                    </Button>
                                  </>
                                ) : (
                                  <>
                                    <Button
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => startEditing(purchase)}
                                      className="text-xs"
                                    >
                                      Edit
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="danger"
                                      onClick={() => handleDelete(purchase.id)}
                                      disabled={isDeleting}
                                      className="text-xs"
                                    >
                                      {isDeleting ? 'Cancelling...' : 'Cancel Order'}
                                    </Button>
                                  </>
                                )}
                              </>
                            )}
                            {!isRecent && (
                              <span className="text-xs text-gray-500">Too old to edit</span>
                            )}
                          </div>
                        </TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
              {purchases.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  You haven{"'"}t made any purchases yet.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <PurchaseSummary purchases={purchases} />
    </div>
  );
}

function PurchaseSummary({ purchases }: { purchases: any[] }) {
  const totalSpent = purchases.reduce((sum, p) => sum + Number(p.total_amount), 0);
  const totalPurchases = purchases.length;
  const avgOrderValue = totalPurchases > 0 ? totalSpent / totalPurchases : 0;
  
  // Get unique crop types
  const cropTypes = [...new Set(purchases.map(p => p.crop_type).filter(Boolean))];
  
  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-green-600">৳{totalSpent.toFixed(2)}</p>
              <p className="text-xs text-gray-500">All time</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-blue-600">{totalPurchases}</p>
              <p className="text-xs text-gray-500">Completed</p>
            </div>
            <div className="text-3xl">📦</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
              <p className="text-2xl font-bold text-purple-600">৳{avgOrderValue.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Per purchase</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Crop Varieties</p>
              <p className="text-2xl font-bold text-indigo-600">{cropTypes.length}</p>
              <p className="text-xs text-gray-500">Types purchased</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
