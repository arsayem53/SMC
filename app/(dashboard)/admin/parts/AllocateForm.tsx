"use client";

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useGetInventoryQuery, useCreateAllocationMutation, useGetUsersQuery } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

type InventoryItem = { id: number; crop_type: string; quantity: number; unit: string };

export default function AllocateForm() {
  const { data: inventoryData } = useGetInventoryQuery();
  const { data: resellers = [] } = useGetUsersQuery({ role: 'reseller', status: 'active' });
  const [createAllocation, { isLoading, error: allocationError }] = useCreateAllocationMutation();
  const { addToast } = useToast();
  
  const [form, setForm] = useState({ inventory_id: "", reseller_id: "", quantity: "100", max_selling_price: "12.50" });

  // Safely extract inventory items from the response
  const inventory = inventoryData?.items || [];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        inventory_id: Number(form.inventory_id),
        reseller_id: Number(form.reseller_id || 3),
        quantity: Number(form.quantity),
        max_selling_price: Number(form.max_selling_price),
      };
      await createAllocation(payload).unwrap();
      
      const selectedInventory = inventory.find(i => i.id === payload.inventory_id);
      const selectedReseller = resellers.find(r => r.id === payload.reseller_id);
      
      addToast({
        type: 'success',
        message: `Successfully allocated ${payload.quantity} units of ${selectedInventory?.crop_type || 'inventory'} to ${selectedReseller?.username || 'reseller'}!`
      });
      
      setForm({ inventory_id: "", reseller_id: "", quantity: "100", max_selling_price: form.max_selling_price });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to create allocation. Please try again.'
      });
      console.error('Allocation failed:', err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid md:grid-cols-5 gap-2 items-end">
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700 font-medium">Inventory</label>
        <select 
          className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
          value={form.inventory_id} 
          onChange={(e)=>setForm({...form, inventory_id: e.target.value})} 
          required
        >
          <option value="">Select</option>
          {inventory.map((i: InventoryItem)=> (
            <option key={i.id} value={i.id}>{i.id} - {i.crop_type} ({i.quantity}{i.unit})</option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700 font-medium">Reseller</label>
        <select 
          className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
          value={form.reseller_id} 
          onChange={(e)=>setForm({...form, reseller_id: e.target.value})} 
          required
        >
          <option value="">Select</option>
          {resellers.map((r)=> (
            <option key={r.id} value={r.id}>{r.username}</option>
          ))}
        </select>
      </div>
      <Input label="Quantity" type="number" value={form.quantity} onChange={(e)=>setForm({...form, quantity: e.target.value})} required />
      <Input label="Max Price" type="number" step="0.01" value={form.max_selling_price} onChange={(e)=>setForm({...form, max_selling_price: e.target.value})} required />
      {allocationError && 'data' in allocationError ? <div className="md:col-span-5 text-sm text-red-600 bg-red-50 p-3 rounded-md">{(allocationError.data as any)?.error || 'Allocation failed'}</div> : null}
      <div className="md:col-span-5">
        <Button type="submit" disabled={isLoading}>{isLoading?"Allocating...":"Allocate"}</Button>
      </div>
    </form>
  );
} 