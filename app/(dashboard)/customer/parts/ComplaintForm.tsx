"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCreateComplaintMutation, useGetPublicPricesQuery } from "@/lib/api";

export default function ComplaintForm() {
  const [form, setForm] = useState({ 
    reseller_id: "", 
    reported_price: "", 
    max_allowed_price: "", 
    description: "", 
    evidence_photo: "" 
  });
  
  const [createComplaint, { isLoading, error: complaintError }] = useCreateComplaintMutation();
  const { data: pricesData = [] } = useGetPublicPricesQuery();
  const [success, setSuccess] = useState<string | null>(null);

  // Type assertion for prices data
  const prices = pricesData as any[];

  function onSelectReseller(resellerId: string) {
    const resellerPrice = prices.find(p => String(p.reseller_id) === resellerId);
    setForm({
      ...form,
      reseller_id: resellerId,
      max_allowed_price: resellerPrice ? String(resellerPrice.max_selling_price) : ""
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccess(null);
    
    try {
      const payload = { 
        reseller_id: Number(form.reseller_id), 
        reported_price: Number(form.reported_price), 
        max_allowed_price: Number(form.max_allowed_price), 
        description: form.description || undefined, 
        evidence_photo: form.evidence_photo || undefined 
      };
      
      await createComplaint(payload).unwrap();
      
      // Reset form and show success
      setForm({ 
        reseller_id: "", 
        reported_price: "", 
        max_allowed_price: "", 
        description: "", 
        evidence_photo: "" 
      });
      setSuccess("Complaint submitted successfully! We will investigate this matter within 24 hours.");
      
      // Clear success message after 5 seconds
      setTimeout(() => setSuccess(null), 5000);
    } catch (err: unknown) {
      console.error('Complaint submission failed:', err);
    }
  }

  const selectedPrice = prices.find(p => String(p.reseller_id) === form.reseller_id);
  const violationAmount = Number(form.reported_price) - Number(form.max_allowed_price);
  const isViolation = violationAmount > 0;

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Reseller</label>
          <select 
            className="w-full h-12 px-3 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            value={form.reseller_id} 
            onChange={(e) => onSelectReseller(e.target.value)} 
            required
          >
            <option value="">Choose the reseller you want to report...</option>
            {prices.map((price) => (
              <option key={price.reseller_id || price.allocation_id} value={price.reseller_id || 3}>
                {price.reseller_name} - {price.crop_type} (Max allowed: ৳{Number(price.max_selling_price).toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        <Input 
          label="Reported Price (৳)" 
          type="number" 
          step="0.01" 
          value={form.reported_price} 
          onChange={(e) => setForm({...form, reported_price: e.target.value})} 
          required 
          placeholder="Enter the price they charged you"
        />
        
        <Input 
          label="Max Allowed Price (৳)" 
          type="number" 
          step="0.01" 
          value={form.max_allowed_price} 
          onChange={(e) => setForm({...form, max_allowed_price: e.target.value})} 
          required 
          readOnly={!!selectedPrice}
          placeholder="Maximum allowed price"
        />

        <div className="md:col-span-2">
          <Input 
            label="Evidence URL (Optional)" 
            value={form.evidence_photo} 
            onChange={(e) => setForm({...form, evidence_photo: e.target.value})} 
            placeholder="Link to receipt, screenshot, or photo"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            className="w-full h-24 px-3 py-2 rounded-md border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
            value={form.description}
            onChange={(e) => setForm({...form, description: e.target.value})}
            placeholder="Provide additional details about the incident (date, time, location, etc.)"
          />
        </div>

        {/* Price Violation Alert */}
        {form.reported_price && form.max_allowed_price && (
          <div className={`md:col-span-2 p-4 rounded-md border ${
            isViolation 
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-green-50 border-green-200 text-green-800'
          }`}>
            <div className="flex items-center">
              <div className={`mr-2 ${isViolation ? 'text-red-500' : 'text-green-500'}`}>
                {isViolation ? '⚠️' : '✅'}
              </div>
              <div>
                {isViolation ? (
                  <div>
                    <strong>Price Violation Detected!</strong>
                    <div className="text-sm mt-1">
                      Overcharge: ৳{violationAmount.toFixed(2)} ({((violationAmount / Number(form.max_allowed_price)) * 100).toFixed(1)}% above allowed price)
                    </div>
                  </div>
                ) : (
                  <div>
                    <strong>No violation detected.</strong>
                    <div className="text-sm mt-1">The reported price is within allowed limits.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="md:col-span-2">
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Submitting..." : "Submit Complaint"}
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
      {complaintError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          <div className="flex items-center">
            <div className="text-red-500 mr-2">✗</div>
            <div>
              {typeof complaintError === 'object' && 'data' in complaintError
                ? (complaintError.data as any)?.error || 'Complaint submission failed'
                : 'Failed to submit complaint. Please try again.'}
            </div>
          </div>
        </div>
      )}

      {/* Selected Reseller Info */}
      {selectedPrice && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h3 className="font-medium text-blue-900 mb-2">Complaint Details</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <p>• Reseller: <span className="font-medium">{selectedPrice.reseller_name}</span></p>
            <p>• Crop: <span className="font-medium">{selectedPrice.crop_type}</span></p>
            <p>• Maximum allowed price: <span className="font-medium">৳{Number(selectedPrice.max_selling_price).toFixed(2)}</span></p>
            <p>• Any price above this limit is a violation that should be reported</p>
          </div>
        </div>
      )}
    </div>
  );
} 