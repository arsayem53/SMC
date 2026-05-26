"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCreateDriverMutation } from "@/lib/api";

export default function DriverForm({ onSuccess }: { onSuccess?: () => void }) {
  const [createDriver, { isLoading, error }] = useCreateDriverMutation();
  
  const [form, setForm] = useState({
    name: "",
    phone: "",
    license_number: "",
    license_expiry: "",
    experience_years: ""
  });
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createDriver({
        name: form.name,
        phone: form.phone,
        license_number: form.license_number,
        license_expiry: form.license_expiry || undefined,
        experience_years: form.experience_years ? Number(form.experience_years) : undefined
      }).unwrap();
      
      setSuccess(true);
      setForm({
        name: "",
        phone: "",
        license_number: "",
        license_expiry: "",
        experience_years: ""
      });
      
      // Call success callback if provided
      if (onSuccess) onSuccess();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to create driver:', err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Driver Name" 
          value={form.name} 
          onChange={(e) => setForm({...form, name: e.target.value})} 
          required 
          placeholder="e.g., John Doe"
        />
        <Input 
          label="Phone Number" 
          value={form.phone} 
          onChange={(e) => setForm({...form, phone: e.target.value})} 
          required 
          placeholder="e.g., +8801712345678"
        />
        <Input 
          label="License Number" 
          value={form.license_number} 
          onChange={(e) => setForm({...form, license_number: e.target.value})} 
          required 
          placeholder="e.g., DL-12345678"
        />
        <Input 
          label="License Expiry" 
          type="date" 
          value={form.license_expiry} 
          onChange={(e) => setForm({...form, license_expiry: e.target.value})} 
        />
        <Input 
          label="Experience (years)" 
          type="number" 
          value={form.experience_years} 
          onChange={(e) => setForm({...form, experience_years: e.target.value})} 
          placeholder="e.g., 5"
        />
      </div>
      
      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Adding Driver..." : "Add Driver"}
        </Button>
      </div>
      
      {success && (
        <div className="text-sm text-green-700 bg-green-50 p-3 rounded-md">
          Driver added successfully!
        </div>
      )}
      
      {error && (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
          {typeof error === 'object' && 'data' in error 
            ? String(error.data) 
            : 'message' in error 
            ? error.message 
            : 'Failed to add driver'}
        </div>
      )}
    </form>
  );
}
