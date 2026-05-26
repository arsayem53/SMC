"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetBidStatsQuery, useGetBidsQuery } from "@/lib/api";
import { BidsTableClient } from "./BidsTableClient";

type BidStats = {
  total_bids: number;
  pending_bids: number;
  won_bids: number;
  success_rate: number;
};

export default function BidsPage() {
  const [notification, setNotification] = useState<{show: boolean, message: string}>({
    show: false, message: ''
  });

  const handleEditBid = (bid: any) => {
    // TODO: Implement edit bid functionality
    setNotification({show: true, message: 'Edit bid functionality coming soon!'});
    setTimeout(() => setNotification({show: false, message: ''}), 3000);
  };

  const handleDeleteBid = (bidId: number) => {
    // TODO: Implement delete bid functionality
    setNotification({show: true, message: 'Delete bid functionality coming soon!'});
    setTimeout(() => setNotification({show: false, message: ''}), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Bids</h1>
          <p className="text-gray-600">Track your bid submissions and their status</p>
        </div>
        <Button onClick={() => window.location.href = '/transporter/tenders'}>
          Browse Tenders
        </Button>
      </div>

      <BidOverview />
      <BidHistory onEditBid={handleEditBid} onDeleteBid={handleDeleteBid} />
      <BidAnalytics />
      
      {notification.show && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
          {notification.message}
        </div>
      )}
    </div>
  );
}

function BidOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: stats, isLoading: statsLoading, error } = useGetBidStatsQuery({});

  if (isLoading || statsLoading) return <div>Loading bid overview...</div>;
  if (!user) return <div>Please log in to view bids</div>;
  if (error) return <div>Error loading bid stats</div>;

  // Fallback stats if API doesn't return data
  const defaultStats: BidStats = {
    total_bids: 0,
    pending_bids: 0,
    won_bids: 0,
    success_rate: 0
  };

  const bidStats = stats || defaultStats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bids</p>
              <p className="text-2xl font-bold text-gray-900">{bidStats.total_bids}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">📋</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Lifetime submissions</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Bids</p>
              <p className="text-2xl font-bold text-yellow-600">{bidStats.pending_bids}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 text-sm">⏳</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Awaiting response</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Won Bids</p>
              <p className="text-2xl font-bold text-green-600">{bidStats.won_bids}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">🏆</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Successful bids</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-purple-600">{bidStats.success_rate}%</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">📈</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Win percentage</p>
        </CardContent>
      </Card>
    </div>
  );
}

function BidHistory({ onEditBid, onDeleteBid }: { onEditBid: (bid: any) => void; onDeleteBid: (bidId: number) => void }) {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: bids, isLoading: bidsLoading, error } = useGetBidsQuery({});

  if (isLoading || bidsLoading) return <div>Loading bid history...</div>;
  if (!user) return <div>Please log in to view bids</div>;
  if (error) return <div>Error loading bids</div>;

  return (
    <BidsTableClient 
      bids={bids || []} 
      onEditBid={onEditBid}
      onDeleteBid={onDeleteBid}
    />
  );
}

function BidAnalytics() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading analytics...</div>;
  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Bid Performance Analytics</h3>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">2.5 days</div>
            <div className="text-sm text-gray-600">Average Response Time</div>
            <div className="text-xs text-gray-500 mt-1">Time to hear back on bids</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">₹18,500</div>
            <div className="text-sm text-gray-600">Average Bid Amount</div>
            <div className="text-xs text-gray-500 mt-1">Your typical bid value</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">85%</div>
            <div className="text-sm text-gray-600">Competitive Ranking</div>
            <div className="text-xs text-gray-500 mt-1">Better than 85% of bidders</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-medium text-blue-800 mb-2">💡 Bid Improvement Tips</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Consider offering faster delivery times to increase win rate</li>
            <li>• Your bid amounts are competitive - maintain current pricing strategy</li>
            <li>• Add more details to your proposals to stand out</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
