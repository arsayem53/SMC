"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetPricingStatsQuery, useGetPricingDataQuery } from "@/lib/api";
import { PricingTableClient } from "./PricingTableClient";

type PriceEntry = {
  id: number;
  crop_type: string;
  current_price: number;
  max_allowed_price: number;
  market_price: number;
  margin_percentage: number;
  last_updated: string;
  status: string;
  compliance_status: 'compliant' | 'warning' | 'violation';
};

type PricingStats = {
  avg_margin: number;
  compliant_prices: number;
  total_crops: number;
  violations: number;
};

export default function PricingPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pricing Management</h1>
          <p className="text-gray-600">Monitor and manage your crop pricing strategy</p>
        </div>
        <Button>Update Prices</Button>
      </div>

      <PricingOverview />
      <CurrentPricing />
      <PricingGuidelines />
    </div>
  );
}

function PricingOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: stats, isLoading: statsLoading } = useGetPricingStatsQuery({});

  if (isLoading || statsLoading) return <div>Loading pricing overview...</div>;
  if (!user || !stats) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Margin</p>
              <p className="text-2xl font-bold text-gray-900">{stats.avg_margin}%</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">📊</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Within recommended range</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Compliant Prices</p>
              <p className="text-2xl font-bold text-gray-900">{stats.compliant_prices}/{stats.total_crops}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">✓</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">{stats.compliant_prices > 0 ? Math.round((stats.compliant_prices / stats.total_crops) * 100) : 0}% compliance rate</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Price Violations</p>
              <p className="text-2xl font-bold text-red-600">{stats.violations}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600 text-sm">⚠</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Requires immediate attention</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Market Status</p>
              <p className="text-2xl font-bold text-green-600">Active</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">🟢</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">All systems operational</p>
        </CardContent>
      </Card>
    </div>
  );
}

function CurrentPricing() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: prices = [], isLoading: pricesLoading } = useGetPricingDataQuery({});

  if (isLoading || pricesLoading) return <div>Loading current pricing...</div>;
  if (!user) return null;

  return <PricingTableClient prices={prices} />;
}

function PricingGuidelines() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Pricing Guidelines</h3>
          <p className="text-sm text-gray-600">SMC pricing compliance requirements</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">Maximum Price Limits</h4>
              <p className="text-sm text-blue-800">
                Your selling price cannot exceed the maximum allowed price set by SMC for each crop type.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">Recommended Margin</h4>
              <p className="text-sm text-green-800">
                Maintain a margin between 5-15% above market price for optimal profitability and compliance.
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <h4 className="font-medium text-yellow-900 mb-2">Price Updates</h4>
              <p className="text-sm text-yellow-800">
                Update your prices regularly based on market fluctuations and SMC notifications.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Market Insights</h3>
          <p className="text-sm text-gray-600">Current market trends and recommendations</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Rice Market</p>
                <p className="text-sm text-gray-600">Stable demand, prices steady</p>
              </div>
              <Badge variant="success">Stable</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Wheat Market</p>
                <p className="text-sm text-gray-600">High demand, consider margin adjustment</p>
              </div>
              <Badge variant="warning">Rising</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Corn Market</p>
                <p className="text-sm text-gray-600">Seasonal variation, monitor closely</p>
              </div>
              <Badge variant="info">Variable</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
