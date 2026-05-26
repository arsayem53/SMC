"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetActiveTendersQuery } from "@/lib/api";
import BidForm from "../parts/BidForm";

type Tender = {
  id: number;
  title: string;
  service_type: string;
  pickup_location: string;
  delivery_location: string;
  estimated_distance: number;
  cargo_weight: number;
  budget_range: number;
  deadline: string;
  requirements: string;
  status: string;
  posted_date: string;
  bids_count: number;
};

type TenderStats = {
  total_active: number;
  new_today: number;
  my_bids: number;
  closing_soon: number;
};

export default function TendersPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Active Tenders</h1>
          <p className="text-gray-600">Browse and bid on transportation contracts</p>
        </div>
        <Button>Refresh Tenders</Button>
      </div>

      <TenderOverview />
      <ActiveTenders />
      <TenderFilters />
    </div>
  );
}

function TenderOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading tender overview...</div>;
  if (!user) return null;

  // Mock data - in real app, fetch from API
  const stats: TenderStats = {
    total_active: 24,
    new_today: 6,
    my_bids: 8,
    closing_soon: 4
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Active</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_active}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">📋</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Available for bidding</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">New Today</p>
              <p className="text-2xl font-bold text-green-600">{stats.new_today}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">🆕</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Posted in last 24h</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">My Bids</p>
              <p className="text-2xl font-bold text-purple-600">{stats.my_bids}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">🤝</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Pending responses</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Closing Soon</p>
              <p className="text-2xl font-bold text-orange-600">{stats.closing_soon}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 text-sm">⏰</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Deadline &lt; 24h</p>
        </CardContent>
      </Card>
    </div>
  );
}

function ActiveTenders() {
  const { data: tenders = [], isLoading, error } = useGetActiveTendersQuery();

  if (isLoading) return <div>Loading active tenders...</div>;
  if (error) return <div>Error loading tenders</div>;

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Active Tenders</h2>
        <p className="text-sm text-gray-600">Browse available transportation contracts</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tenders.map((tender) => (
            <div key={tender.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium">Tender #{tender.id}</p>
                <p className="text-sm text-gray-600">
                  {/* {tender.pickup_location} → {tender.delivery_location} */}
                </p>
                <p className="text-xs text-gray-500">
                  {/* Weight: {tender.weight}kg • Distance: {tender.distance}km */}
                </p>
              </div>
              <Badge variant={tender.status === 'active' ? 'success' : 'warning'}>
                {tender.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function TenderFilters() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Quick Filters</h3>
          <p className="text-sm text-gray-600">Filter tenders by common criteria</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <Button variant="secondary" className="justify-start">
              🚛 Long Distance
            </Button>
            <Button variant="secondary" className="justify-start">
              🏘️ Regional
            </Button>
            <Button variant="secondary" className="justify-start">
              ⚡ Express
            </Button>
            <Button variant="secondary" className="justify-start">
              ❄️ Temperature Controlled
            </Button>
            <Button variant="secondary" className="justify-start">
              ⏰ Closing Soon
            </Button>
            <Button variant="secondary" className="justify-start">
              💰 High Budget
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Bidding Tips</h3>
          <p className="text-sm text-gray-600">Maximize your chances of winning</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-1">Competitive Pricing</h4>
              <p className="text-sm text-blue-800">
                Research market rates and bid competitively while maintaining profitability.
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-1">Quick Response</h4>
              <p className="text-sm text-green-800">
                Submit bids early - many contracts are awarded on a first-come basis.
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-medium text-purple-900 mb-1">Detailed Proposals</h4>
              <p className="text-sm text-purple-800">
                Include vehicle details, insurance coverage, and delivery timeline.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
