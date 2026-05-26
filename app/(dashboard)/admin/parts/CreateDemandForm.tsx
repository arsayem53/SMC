"use client";

import React, { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useCreateDemandMutation } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

export default function CreateDemandForm() {
  const [createDemand, { isLoading, error }] = useCreateDemandMutation();
  const { addToast } = useToast();
  
  const [crop_type, setCrop] = useState("Wheat");
  const [quantity_required, setQty] = useState<number>(1000);
  const [deadline, setDeadline] = useState<string>(new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0,10));
  const [price_per_unit, setPpu] = useState<string>("12.50");
  const [region, setRegion] = useState<string>("North");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createDemand({ 
        crop_type, 
        quantity_required, 
        deadline, 
        price_per_unit: parseFloat(price_per_unit), 
        region 
      }).unwrap();
      
      // Show success toast
      addToast({
        type: 'success',
        message: `Demand for ${quantity_required} units of ${crop_type} created successfully!`
      });
      
      // Reset form on success
      setCrop("Wheat");
      setQty(1000);
      setDeadline(new Date(Date.now() + 7*24*3600*1000).toISOString().slice(0,10));
      setPpu("12.50");
      setRegion("North");
    } catch (err: any) {
      // Show error toast
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to create demand. Please try again.'
      });
      console.error('Failed to create demand:', err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid md:grid-cols-5 gap-2 items-end">
      <Input label="Crop" value={crop_type} onChange={(e) => setCrop(e.target.value)} required />
      <Input label="Quantity" type="number" value={String(quantity_required)} onChange={(e) => setQty(Number(e.target.value))} required />
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700 font-medium">Deadline</label>
        <input 
          className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
          type="date" 
          value={deadline} 
          onChange={(e) => setDeadline(e.target.value)} 
          required 
        />
      </div>
      <Input label="Price/unit" type="number" step="0.01" value={price_per_unit} onChange={(e) => setPpu(e.target.value)} />
      <Input label="Region" value={region} onChange={(e) => setRegion(e.target.value)} />
      {error ? (
        <div className="md:col-span-5 text-sm text-red-600 bg-red-50 p-3 rounded-md">
          {typeof error === 'object' && 'data' in error 
            ? String(error.data) 
            : 'message' in error 
            ? error.message 
            : 'Failed to create demand'}
        </div>
      ) : null}
      <div className="md:col-span-5">
        <Button type="submit" disabled={isLoading}>{isLoading ? "Creating..." : "Create Demand"}</Button>
      </div>
    </form>
  );
} 