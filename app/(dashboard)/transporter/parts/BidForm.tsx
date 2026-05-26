"use client";

import React, { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useCreateBidMutation } from "@/lib/api";

export default function BidForm({ tenderId }: { tenderId: number }) {
  const [createBid, { isLoading, error }] = useCreateBidMutation();

  const [form, setForm] = useState({ bid_amount: "1000", delivery_time: "24" });
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createBid({
        tender_id: tenderId,
        bid_amount: Number(form.bid_amount),
        delivery_time: Number(form.delivery_time),
      }).unwrap();

      setSuccess(true);
      setForm({ bid_amount: "1000", delivery_time: "24" });

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      // Error is handled by RTK Query
      console.error("Failed to create bid:", err);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="flex items-end gap-4">
        <Input
          label="Bid Amount"
          type="number"
          value={form.bid_amount}
          onChange={(e) => setForm({ ...form, bid_amount: e.target.value })}
          required
        />
        <Input
          label="Delivery Time (hours)"
          type="number"
          value={form.delivery_time}
          onChange={(e) => setForm({ ...form, delivery_time: e.target.value })}
          required
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Submitting..." : "Submit Bid"}
        </Button>
      </div>

      {success ? (
        <div className="text-sm text-green-700 bg-green-50 p-3 rounded-md">
          Bid submitted successfully!
        </div>
      ) : null}
      {error ? (
        <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
          {typeof error === "object" && "data" in error
            ? String(error.data)
            : "message" in error
            ? error.message
            : "Failed to submit bid"}
        </div>
      ) : null}
    </form>
  );
}
