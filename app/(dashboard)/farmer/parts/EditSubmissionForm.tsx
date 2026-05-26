"use client";

import React, { useState, useEffect } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useUpdateSubmissionMutation, type SubmissionFromDB } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

interface EditSubmissionFormProps {
  submission: SubmissionFromDB;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EditSubmissionForm({ 
  submission, 
  onSuccess, 
  onCancel 
}: EditSubmissionFormProps) {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    expected_yield: submission.expected_yield.toString(),
    harvest_date: submission.harvest_date.slice(0, 10), // Format date for input
    location: submission.location || ""
  });
  
  const [updateSubmission, { isLoading, error }] = useUpdateSubmissionMutation();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateSubmission({
        id: submission.id,
        expected_yield: Number(form.expected_yield),
        harvest_date: form.harvest_date,
        location: form.location || null
      }).unwrap();
      
      addToast({
        type: 'success',
        message: `Submission #${submission.id} updated successfully!`
      });
      
      onSuccess();
      
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to update submission. Please try again.'
      });
      console.error('Update failed:', err);
    }
  }

  return (
    <div className="border rounded-lg p-4 bg-blue-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Edit Submission #{submission.id}</h3>
        <div className="text-sm text-gray-600">
          Crop: <span className="font-medium">{submission.crop_type}</span>
        </div>
      </div>
      
      <form onSubmit={onSubmit} className="grid md:grid-cols-3 gap-4">
        <Input 
          label="Expected Yield (kg) *" 
          type="number" 
          value={form.expected_yield} 
          onChange={(e) => setForm({...form, expected_yield: e.target.value})} 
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
            onChange={(e) => setForm({...form, harvest_date: e.target.value})} 
            required 
            min={new Date().toISOString().slice(0,10)}
          />
        </div>
        
        <Input 
          label="Location" 
          value={form.location} 
          onChange={(e) => setForm({...form, location: e.target.value})} 
          placeholder="Farm location (optional)"
        />
        
        {error && 'data' in error && (
          <div className="md:col-span-3 text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">
            <strong>Error:</strong> {(error.data as any)?.error || 'Update failed'}
          </div>
        )}
        
        <div className="md:col-span-3 flex gap-2">
          <Button type="submit" disabled={isLoading} className="flex-1">
            {isLoading ? "Updating..." : "Update Submission"}
          </Button>
          <Button 
            type="button" 
            onClick={onCancel}
            className="flex-1 bg-gray-500 hover:bg-gray-600"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
