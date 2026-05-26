"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetSalesStatsQuery, useGetSalesQuery } from "@/lib/api";
import { SalesTableClient } from "./SalesTableClient";
import { SaleRecordForm } from "./SaleRecordForm";

type Sale = {
  id: number;
  customer_id: number;
  crop_type: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  sale_date: string;
  customer_name?: string;
  payment_status: string;
  delivery_status: string;
};

type SalesStats = {
  total_sales: number;
  total_revenue: number;
  pending_deliveries: number;
  average_sale_value: number;
};

export default function SalesPage() {
  const [showRecordForm, setShowRecordForm] = useState(false);

  if (showRecordForm) {
    return (
      <div className="space-y-6">
        <SaleRecordForm
          onSuccess={() => {
            setShowRecordForm(false);
            // Refetch data will happen automatically due to cache invalidation
          }}
          onCancel={() => setShowRecordForm(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales Management</h1>
          <p className="text-gray-600">Track your sales performance and customer orders</p>
        </div>
        <Button onClick={() => setShowRecordForm(true)}>
          Record New Sale
        </Button>
      </div>

      <SalesOverview />
      <RecentSales />
      <SalesAnalytics />
    </div>
  );
}

function SalesOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: stats, isLoading: statsLoading } = useGetSalesStatsQuery({});

  if (isLoading || statsLoading) return <div>Loading sales overview...</div>;
  if (!user || !stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_sales}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">📈</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">+12% from last month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">৳{stats.total_revenue.toLocaleString()}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">💰</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">+8% from last month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Deliveries</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pending_deliveries}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 text-sm">🚚</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">2 urgent deliveries</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Sale Value</p>
              <p className="text-2xl font-bold text-gray-900">৳{stats.average_sale_value.toLocaleString()}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">📊</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">+5% from last month</p>
        </CardContent>
      </Card>
    </div>
  );
}

function RecentSales() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: sales = [], isLoading: salesLoading } = useGetSalesQuery({});

  if (isLoading || salesLoading) return <div>Loading recent sales...</div>;
  if (!user) return null;

  return <SalesTableClient sales={sales} />;
}

function SalesAnalytics() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Top Selling Crops</h3>
          <p className="text-sm text-gray-600">Most popular crops by volume</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Rice</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{width: '85%'}}></div>
                </div>
                <span className="text-sm text-gray-600">85%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Wheat</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{width: '65%'}}></div>
                </div>
                <span className="text-sm text-gray-600">65%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">Corn</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-600 h-2 rounded-full" style={{width: '45%'}}></div>
                </div>
                <span className="text-sm text-gray-600">45%</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Payment Status Overview</h3>
          <p className="text-sm text-gray-600">Current payment status distribution</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Paid</span>
              </div>
              <span className="font-semibold">৳1,890,000</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Pending</span>
              </div>
              <span className="font-semibold">৳420,000</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Overdue</span>
              </div>
              <span className="font-semibold">৳140,000</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
