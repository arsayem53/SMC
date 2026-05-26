"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCreatePurchaseMutation } from "@/lib/api";

type Allocation = { allocation_id: number; reseller_id?: number; reseller_name: string; crop_type: string; max_selling_price: number };

export default function PurchaseForm({ allocations }: { allocations: Allocation[] }) {
  const [createPurchase, { isLoading, error }] = useCreatePurchaseMutation();
  
  const [form, setForm] = useState({ allocation_id: "", reseller_id: "", quantity: "1", unit_price: "" });
  const [success, setSuccess] = useState<string | null>(null);

  function onSelectAllocation(id: string) {
    const found = allocations.find((a: Allocation) => String(a.allocation_id) === id);
    if (found) {
      setForm({ 
        ...form, 
        allocation_id: id, 
        reseller_id: String(found.reseller_id || 3),
        unit_price: String(found.max_selling_price || 12.00)
      });
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccess(null);
    
    try {
      const payload = { 
        reseller_id: Number(form.reseller_id),
        allocation_id: Number(form.allocation_id), 
        quantity: Number(form.quantity), 
        unit_price: Number(form.unit_price) 
      };
      
      await createPurchase(payload).unwrap();
      
      // Reset form and show success message
      setForm({ allocation_id: "", reseller_id: "", quantity: "1", unit_price: "" });
      setSuccess("Purchase recorded successfully! Thank you for your order.");
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err) {
      // Error is handled by RTK Query
      console.error('Failed to create purchase:', err);
    }
  }

  const selectedAllocation = allocations.find(a => String(a.allocation_id) === form.allocation_id);

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Crop Allocation</label>
          <select 
            className="w-full h-12 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
            value={form.allocation_id} 
            onChange={(e) => onSelectAllocation(e.target.value)} 
            required
          >
            <option value="">Choose a crop and reseller...</option>
            {allocations.filter(a => a.allocation_id).map((a: Allocation) => (
              <option key={a.allocation_id} value={a.allocation_id}>
                {a.crop_type} - {a.reseller_name} (Max ৳{Number(a.max_selling_price).toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        <Input 
          label="Quantity (units)" 
          type="number" 
          min="1"
          value={form.quantity} 
          onChange={(e) => setForm({...form, quantity: e.target.value})} 
          required 
        />
        
        <Input 
          label="Unit Price (৳)" 
          type="number" 
          step="0.01"
          max={selectedAllocation ? selectedAllocation.max_selling_price : undefined}
          value={form.unit_price} 
          onChange={(e) => setForm({...form, unit_price: e.target.value})} 
          required 
        />

        <div className="flex items-end">
          <div className="w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">Total Amount</label>
            <div className="h-12 px-3 rounded-md border border-gray-200 bg-gray-50 text-gray-700 flex items-center font-semibold">
              ৳{(Number(form.quantity) * Number(form.unit_price) || 0).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Processing..." : "Complete Purchase"}
          </Button>
        </div>
      </form>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="text-green-500 mr-2">✓</div>
            <div>{success}</div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="text-red-500 mr-2">✗</div>
            <div>
              {typeof error === 'object' && 'data' in error 
                ? String(error.data) 
                : 'message' in error 
                ? error.message 
                : 'Failed to create purchase. Please try again.'}
            </div>
          </div>
        </div>
      )}

      {/* Purchase Guidelines */}
      {selectedAllocation && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 className="font-medium text-blue-900 mb-2">Purchase Information</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <p>• Reseller: <span className="font-medium">{selectedAllocation.reseller_name}</span></p>
            <p>• Crop: <span className="font-medium">{selectedAllocation.crop_type}</span></p>
            <p>• Maximum allowed price: <span className="font-medium">৳{Number(selectedAllocation.max_selling_price).toFixed(2)}</span></p>
            <p>• Please ensure the unit price does not exceed the maximum allowed price</p>
          </div>
        </div>
      )}
    </div>
  );
} 