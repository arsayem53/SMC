"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { 
  useGetResellerAllocationsQuery, 
  useCreatePurchaseMutation,
  useGetUserProfileQuery,
  CreatePurchaseRequest 
} from "@/lib/api";

interface SaleRecordFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function SaleRecordForm({ onSuccess, onCancel }: SaleRecordFormProps) {
  const [formData, setFormData] = useState({
    customer_name: "",
    customer_phone: "",
    allocation_id: "",
    quantity: "",
    unit_price: "",
    payment_method: "cash"
  });
  
  const { addToast } = useToast();
  const { data: user } = useGetUserProfileQuery();
  const { data: allocations = [] } = useGetResellerAllocationsQuery(
    user?.id?.toString() || "0",
    { skip: !user?.id }
  );
  const [createPurchase, { isLoading }] = useCreatePurchaseMutation();

  const selectedAllocation = allocations.find(
    (a: any) => a.id.toString() === formData.allocation_id
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.customer_name || !formData.allocation_id || !formData.quantity || !formData.unit_price) {
      addToast({ message: "Please fill in all required fields", type: 'error' });
      return;
    }

    const quantity = parseFloat(formData.quantity);
    const unitPrice = parseFloat(formData.unit_price);

    if (isNaN(quantity) || quantity <= 0) {
      addToast({ message: "Please enter a valid quantity", type: 'error' });
      return;
    }

    if (isNaN(unitPrice) || unitPrice <= 0) {
      addToast({ message: "Please enter a valid unit price", type: 'error' });
      return;
    }

    if (selectedAllocation && unitPrice > selectedAllocation.max_selling_price) {
      addToast({ 
        message: `Unit price cannot exceed ৳${selectedAllocation.max_selling_price}`, 
        type: 'error' 
      });
      return;
    }

    try {
      if (!user?.id) {
        addToast({ message: "User not found", type: 'error' });
        return;
      }

      await createPurchase({
        reseller_id: user.id,
        allocation_id: parseInt(formData.allocation_id),
        quantity: quantity,
        unit_price: unitPrice,
        total_amount: quantity * unitPrice,
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        payment_method: formData.payment_method
      }).unwrap();
      
      addToast({ message: "Sale recorded successfully!", type: 'success' });
      onSuccess();
    } catch (error: any) {
      addToast({ 
        message: error?.data?.error || "Failed to record sale", 
        type: 'error' 
      });
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Record New Sale</h2>
        <p className="text-sm text-gray-600">Record a sale transaction with customer details</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Name *
              </label>
              <Input
                type="text"
                value={formData.customer_name}
                onChange={(e) => handleInputChange('customer_name', e.target.value)}
                placeholder="Enter customer name"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Phone
              </label>
              <Input
                type="text"
                value={formData.customer_phone}
                onChange={(e) => handleInputChange('customer_phone', e.target.value)}
                placeholder="Enter customer phone"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Allocation *
            </label>
            <select
              value={formData.allocation_id}
              onChange={(e) => handleInputChange('allocation_id', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              required
            >
              <option value="">Select an allocation</option>
              {allocations.map((allocation: any) => (
                <option key={allocation.id} value={allocation.id}>
                  {allocation.crop_type} - {allocation.allocated_quantity} {allocation.unit} 
                  (Max: ৳{allocation.max_selling_price}/unit)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity *
              </label>
              <Input
                type="number"
                value={formData.quantity}
                onChange={(e) => handleInputChange('quantity', e.target.value)}
                placeholder="Enter quantity"
                step="0.01"
                min="0"
                required
              />
              {selectedAllocation && (
                <p className="text-xs text-gray-500 mt-1">
                  Available: {selectedAllocation.allocated_quantity} units
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Unit Price (৳) *
              </label>
              <Input
                type="number"
                value={formData.unit_price}
                onChange={(e) => handleInputChange('unit_price', e.target.value)}
                placeholder="Enter unit price"
                step="0.01"
                min="0"
                required
              />
              {selectedAllocation && (
                <p className="text-xs text-gray-500 mt-1">
                  Max allowed: ৳{selectedAllocation.max_selling_price}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              value={formData.payment_method}
              onChange={(e) => handleInputChange('payment_method', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="cash">Cash</option>
              <option value="mobile_banking">Mobile Banking</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="credit">Credit</option>
            </select>
          </div>

          {formData.quantity && formData.unit_price && (
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700">
                Total Amount: ৳{(parseFloat(formData.quantity || '0') * parseFloat(formData.unit_price || '0')).toLocaleString()}
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Recording..." : "Record Sale"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
