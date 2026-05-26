"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCreateVehicleMutation } from "@/lib/api";

export default function VehicleForm({ onSuccess }: { onSuccess?: () => void }) {
  const [createVehicle, { isLoading, error }] = useCreateVehicleMutation();
  
  const [form, setForm] = useState({
    vehicle_number: "",
    vehicle_type: "",
    capacity: "",
    current_location: "",
    fuel_efficiency: "",
    insurance_expiry: "",
    permit_expiry: ""
  });
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createVehicle({
        vehicle_number: form.vehicle_number,
        vehicle_type: form.vehicle_type,
        capacity: Number(form.capacity),
        current_location: form.current_location || undefined,
        fuel_efficiency: form.fuel_efficiency ? Number(form.fuel_efficiency) : undefined,
        insurance_expiry: form.insurance_expiry || undefined,
        permit_expiry: form.permit_expiry || undefined
      }).unwrap();
      
      setSuccess(true);
      setForm({
        vehicle_number: "",
        vehicle_type: "",
        capacity: "",
        current_location: "",
        fuel_efficiency: "",
        insurance_expiry: "",
        permit_expiry: ""
      });
      
      // Call success callback if provided
      if (onSuccess) onSuccess();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to create vehicle:', err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Vehicle Number" 
          value={form.vehicle_number} 
          onChange={(e) => setForm({...form, vehicle_number: e.target.value})} 
          required 
          placeholder="e.g., DHK-1234"
        />
        <Input 
          label="Vehicle Type" 
          value={form.vehicle_type} 
          onChange={(e) => setForm({...form, vehicle_type: e.target.value})} 
          required 
          placeholder="e.g., Truck, Van, Pickup"
        />
        <Input 
          label="Capacity (kg)" 
          type="number" 
          value={form.capacity} 
          onChange={(e) => setForm({...form, capacity: e.target.value})} 
          required 
          placeholder="e.g., 5000"
        />
        <Input 
          label="Current Location" 
          value={form.current_location} 
          onChange={(e) => setForm({...form, current_location: e.target.value})} 
          placeholder="e.g., Dhaka"
        />
        <Input 
          label="Fuel Efficiency (km/l)" 
          type="number" 
          value={form.fuel_efficiency} 
          onChange={(e) => setForm({...form, fuel_efficiency: e.target.value})} 
          placeholder="e.g., 12"
        />
        <Input 
          label="Insurance Expiry" 
          type="date" 
          value={form.insurance_expiry} 
          onChange={(e) => setForm({...form, insurance_expiry: e.target.value})} 
        />
        <Input 
          label="Permit Expiry" 
          type="date" 
          value={form.permit_expiry} 
          onChange={(e) => setForm({...form, permit_expiry: e.target.value})} 
        />
      </div>
      
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Adding Vehicle..." : "Add Vehicle"}
        </Button>
      </div>
      
      {success && (
        <div className="text-sm text-green-700 bg-green-50 p-3 rounded-md">
          Vehicle added successfully!
        </div>
      )}
      
      {error && (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
          {typeof error === 'object' && 'data' in error 
            ? String(error.data) 
            : 'message' in error 
            ? error.message 
            : 'Failed to add vehicle'}
        </div>
      )}
    </form>
  );
}
