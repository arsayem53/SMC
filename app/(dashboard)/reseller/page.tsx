"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import {
  useGetUserProfileQuery,
  useGetResellerAllocationsQuery,
} from "@/lib/api";

type Allocation = {
  id: number;
  crop_type: string;
  allocated_quantity: number;
  unit: string;
  government_price: number;
  max_selling_price: number;
  status: string;
  allocated_at?: string;
};

export default function ResellerHome() {
  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Reseller Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Manage your allocations and track sales performance
        </p>
      </div>

      <BusinessOverview />
      <QuickActions />
      <RecentActivity />
    </div>
  );
}

function BusinessOverview() {
  const { data: user } = useGetUserProfileQuery();
  const {
    data: allocations = [],
    isLoading,
    error,
  } = useGetResellerAllocationsQuery(user?.id?.toString() || "0", {
    skip: !user?.id,
  });

  if (isLoading) return <div>Loading business overview...</div>;
  if (error) return <div>Error loading business data</div>;

  // Type assertion since API response might have more properties than our interface
  const allocationsWithDetails = allocations as unknown as {
    id: number;
    quantity: number;
    max_selling_price: number;
    allocated_at: string;
    status?: string;
    allocated_quantity?: number;
    government_price?: number;
    crop_type?: string;
    unit?: string;
  }[];

  const activeAllocations = allocationsWithDetails.filter(
    (a) => a.status === "active"
  ).length;
  const totalValue = allocationsWithDetails.reduce(
    (sum, a) =>
      sum +
      (a.allocated_quantity || a.quantity) * (Number(a.government_price) || 0),
    0
  );
  const totalQuantity = allocationsWithDetails.reduce(
    (sum, a) => sum + (a.allocated_quantity || a.quantity),
    0
  );
  const avgMargin =
    allocationsWithDetails.length > 0
      ? allocationsWithDetails.reduce((sum, a) => {
          const costPrice = Number(a.government_price) || 0;
          const sellPrice = Number(a.max_selling_price) || 0;
          return costPrice > 0
            ? sum + ((sellPrice - costPrice) / costPrice) * 100
            : sum;
        }, 0) / allocationsWithDetails.length
      : 0;

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Active Allocations
              </p>
              <p className="text-2xl font-bold text-blue-600">
                {activeAllocations}
              </p>
              <p className="text-xs text-gray-500">Currently selling</p>
            </div>
            <div className="text-3xl">📦</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Total Inventory
              </p>
              <p className="text-2xl font-bold text-green-600">
                {totalQuantity.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">units available</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Inventory Value
              </p>
              <p className="text-2xl font-bold text-purple-600">
                ৳{totalValue.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">at cost price</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Avg Margin</p>
              <p className="text-2xl font-bold text-emerald-600">
                {avgMargin.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500">profit potential</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      title: "View Allocations",
      description: "Manage your crop allocations",
      href: "/reseller/allocations",
      icon: "📋",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
    },
    {
      title: "Sales Dashboard",
      description: "Track sales and performance",
      href: "/reseller/sales",
      icon: "💼",
      color: "bg-green-50 border-green-200 hover:bg-green-100",
    },
    {
      title: "Price Management",
      description: "Set and monitor prices",
      href: "/reseller/pricing",
      icon: "💰",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <p className="text-gray-600">Access key reseller functions</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4">
          {actions.map((action, idx) => (
            <Link
              key={idx}
              href={action.href}
              className={`block p-6 rounded-lg border-2 transition-colors ${action.color}`}
            >
              <div className="text-center">
                <div className="text-4xl mb-3">{action.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  {action.title}
                </h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivity() {
  const { data: user } = useGetUserProfileQuery();
  const {
    data: allocations = [],
    isLoading,
    error,
  } = useGetResellerAllocationsQuery(user?.id?.toString() || "0", {
    skip: !user?.id,
  });

  if (isLoading) return <div>Loading recent activity...</div>;
  if (error) return <div>Error loading activity data</div>;

  // Type assertion for the API response
  const allocationsWithDetails = allocations as unknown as {
    id: number;
    quantity: number;
    max_selling_price: number;
    allocated_at: string;
    status?: string;
    allocated_quantity?: number;
    government_price?: number;
    crop_type?: string;
    unit?: string;
  }[];

  const recentAllocations = allocationsWithDetails.slice(0, 5);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recent Allocations</h2>
          <p className="text-sm text-gray-600">
            Latest crop allocations received
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentAllocations.map((allocation) => {
              const costPrice = Number(allocation.government_price) || 0;
              const maxSellingPrice = Number(allocation.max_selling_price) || 0;
              const margin =
                costPrice > 0
                  ? ((maxSellingPrice - costPrice) / costPrice) * 100
                  : 0;

              return (
                <div
                  key={allocation.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">
                      {allocation.crop_type || `Allocation #${allocation.id}`}
                    </p>
                    <p className="text-sm text-gray-600">
                      {(
                        allocation.allocated_quantity || allocation.quantity
                      ).toLocaleString()}{" "}
                      {allocation.unit || "units"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-600">
                      ৳{maxSellingPrice.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {margin.toFixed(1)}% margin
                    </p>
                  </div>
                </div>
              );
            })}
            {recentAllocations.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                No allocations yet
              </p>
            )}
          </div>
          <div className="mt-4">
            <Link
              href="/reseller/allocations"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all allocations →
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Business Insights</h2>
          <p className="text-sm text-gray-600">Tips for successful selling</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-800 mb-2">
                🎯 Pricing Strategy
              </h3>
              <p className="text-sm text-green-700">
                Stay competitive while maximizing margins. Monitor customer
                complaints to avoid violations.
              </p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-2">
                📊 Quality Assurance
              </h3>
              <p className="text-sm text-blue-700">
                Maintain crop quality to build customer trust and reduce
                complaints.
              </p>
            </div>

            <div className="bg-amber-50 p-4 rounded-lg">
              <h3 className="font-medium text-amber-800 mb-2">
                ⚡ Quick Turnaround
              </h3>
              <p className="text-sm text-amber-700">
                Faster inventory turnover leads to better cash flow and fresher
                products.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
