"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetResellerAllocationsQuery, type AllocationFromDB } from "@/lib/api";
import { AllocationsTableClient } from "./AllocationsTableClient";
import { useRouter } from "next/navigation";

export default function ResellerAllocationsPage() {
  const { data: user } = useGetUserProfileQuery();
  const {
    data: allocations = [],
    isLoading,
    error,
    refetch
  } = useGetResellerAllocationsQuery(user?.id?.toString() || "0", {
    skip: !user?.id,
  });
  const router = useRouter();

  const handleSellClick = (allocation: AllocationFromDB) => {
    // Navigate to sales page with allocation context
    router.push(`/reseller/sales?allocation=${allocation.id}`);
  };

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Allocations</h1>
          <p className="text-gray-600 mt-1">View and manage your crop allocations</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="text-gray-500">Loading allocations...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Allocations</h1>
          <p className="text-gray-600 mt-1">View and manage your crop allocations</p>
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-red-600 mb-4">Error loading allocations</div>
              <Button onClick={handleRefresh}>Try Again</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Allocations</h1>
        <p className="text-gray-600 mt-1">View and manage your crop allocations</p>
      </div>

      <div className="grid gap-6">
        <AllocationsSummary allocations={allocations} />
        <AllocationsTableClient
          allocations={allocations}
          onSellClick={handleSellClick}
          onRefresh={handleRefresh}
        />
      </div>
    </div>
  );
}

function AllocationsSummary({ allocations }: { allocations: AllocationFromDB[] }) {
  const stats = allocations.reduce(
    (acc, allocation) => {
      acc.total++;
      if (allocation.status === 'active') acc.active++;
      else if (allocation.status === 'sold_out') acc.soldOut++;
      else if (allocation.status === 'expired') acc.expired++;
      
      acc.totalValue += allocation.allocated_quantity * allocation.max_selling_price;
      
      return acc;
    },
    { total: 0, active: 0, soldOut: 0, expired: 0, totalValue: 0 }
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <p className="text-sm text-gray-600">Total Allocations</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          <p className="text-sm text-gray-600">Active</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-blue-600">{stats.soldOut}</div>
          <p className="text-sm text-gray-600">Sold Out</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-red-600">{stats.expired}</div>
          <p className="text-sm text-gray-600">Expired</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4">
          <div className="text-2xl font-bold text-gray-900">
            ৳{stats.totalValue.toLocaleString()}
          </div>
          <p className="text-sm text-gray-600">Total Value</p>
        </CardContent>
      </Card>
    </div>
  );
}