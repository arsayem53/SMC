"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { useCreateSubmissionMutation } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

type Demand = { id: number; crop_type: string; region: string | null };

export default function SubmissionForm({ demands }: { demands: Demand[] }) {
  const router = useRouter();
  const { addToast } = useToast();
  const [form, setForm] = useState({ 
    demand_id: "", 
    expected_yield: "500", 
    harvest_date: new Date().toISOString().slice(0,10), 
    location: "" 
  });
  const [createSubmission, { isLoading, error: submissionError }] = useCreateSubmissionMutation();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = { 
        demand_id: Number(form.demand_id), 
        expected_yield: Number(form.expected_yield), 
        harvest_date: form.harvest_date, 
        location: form.location || null 
      };
      
      await createSubmission(payload).unwrap();
      
      // Success feedback
      addToast({
        type: 'success',
        message: `Crop submission created successfully! Your ${form.expected_yield}kg offer is now under review.`
      });
      
      // Reset form
      setForm({ 
        demand_id: "", 
        expected_yield: "500", 
        harvest_date: new Date().toISOString().slice(0,10), 
        location: "" 
      });
      
      // Navigate to submissions page
      router.push('/farmer/submissions');
      
    } catch (err: any) {
      // Error feedback
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to submit crop offer. Please try again.'
      });
      console.error('Submission failed:', err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid md:grid-cols-4 gap-2 items-end">
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700 font-medium">Demand *</label>
        <select 
          className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
          value={form.demand_id} 
          onChange={(e)=>setForm({...form, demand_id: e.target.value})} 
          required
        >
          <option value="">Select a demand</option>
          {demands.map((d: Demand)=> (
            <option key={d.id} value={d.id}>{d.crop_type} ({d.region || 'All regions'})</option>
          ))}
        </select>
      </div>
      
      <Input 
        label="Expected Yield (kg) *" 
        type="number" 
        value={form.expected_yield} 
        onChange={(e)=>setForm({...form, expected_yield: e.target.value})} 
        required 
        min="1"
        step="1"
      />
      
      <div className="flex flex-col gap-1">
        <label className="text-sm text-gray-700 font-medium">Harvest Date *</label>
        <input 
          className="h-10 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
          type="date" 
          value={form.harvest_date} 
          onChange={(e)=>setForm({...form, harvest_date: e.target.value})} 
          required 
          min={new Date().toISOString().slice(0,10)}
        />
      </div>
      
      <Input 
        label="Location" 
        value={form.location} 
        onChange={(e)=>setForm({...form, location: e.target.value})} 
        placeholder="Farm location (optional)"
      />
      
      {submissionError && 'data' in submissionError && (
        <div className="md:col-span-4 text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
          <strong>Error:</strong> {(submissionError.data as any)?.error || 'Submission failed'}
        </div>
      )}
      
      <div className="md:col-span-4">
        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? "Submitting..." : "Submit Crop Offer"}
        </Button>
      </div>
    </form>
  );
} 