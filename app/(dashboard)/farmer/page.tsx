"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { useGetUserProfileQuery, useGetDemandsQuery, useGetFarmerSubmissionsQuery } from "@/lib/api";
import type { SubmissionFromDB } from "@/lib/api";

type Demand = { 
  id: number; 
  crop_type: string; 
  quantity_required: number; 
  region: string | null; 
  deadline: string;
  status: string;
};

export default function FarmerHome() {
  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Farmer Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your crops and respond to market demands</p>
      </div>
      
      <FarmOverview />
      <QuickActions />
      <RecentActivity />
    </div>
  );
}

function FarmOverview() {
  const { data: user, isLoading: userLoading } = useGetUserProfileQuery();
  const { data: demands = [], isLoading: demandsLoading } = useGetDemandsQuery({ status: 'open' });
  const { data: submissions = [], isLoading: submissionsLoading } = useGetFarmerSubmissionsQuery(
    user?.id?.toString() || '',
    { skip: !user?.id }
  );

  const isLoading = userLoading || demandsLoading || submissionsLoading;

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load user data</p>
        </CardContent>
      </Card>
    );
  }

  const pendingSubmissions = submissions.filter(s => s.status === 'submitted').length;
  const approvedSubmissions = submissions.filter(s => s.status === 'approved').length;
  const rejectedSubmissions = submissions.filter(s => s.status === 'rejected').length;
  const totalYield = submissions.reduce((sum, s) => sum + s.expected_yield, 0);

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Open Demands</p>
              <p className="text-2xl font-bold text-blue-600">{demands.length}</p>
              <p className="text-xs text-gray-500">Available to fulfill</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">My Submissions</p>
              <p className="text-2xl font-bold text-green-600">{submissions.length}</p>
              <p className="text-xs text-gray-500">{pendingSubmissions} pending, {rejectedSubmissions} rejected</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Expected Yield</p>
              <p className="text-2xl font-bold text-purple-600">{totalYield.toLocaleString()}</p>
              <p className="text-xs text-gray-500">total units</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-emerald-600">{approvedSubmissions}</p>
              <p className="text-xs text-gray-500">submissions</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      title: "View Market Demands",
      description: "See what crops are in demand",
      href: "/farmer/demands",
      icon: "📊",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100"
    },
    {
      title: "Submit Crop Offer",
      description: "Offer your crops to the market",
      href: "/farmer/submit",
      icon: "🌾",
      color: "bg-green-50 border-green-200 hover:bg-green-100"
    },
    {
      title: "My Submissions",
      description: "Track your submitted offers",
      href: "/farmer/submissions",
      icon: "📝",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <p className="text-gray-600">Access key farming functions</p>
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
                <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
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
  const { data: demands = [], isLoading: demandsLoading } = useGetDemandsQuery({ status: 'open' });
  const { data: submissions = [], isLoading: submissionsLoading } = useGetFarmerSubmissionsQuery(
    user?.id?.toString() || '',
    { skip: !user?.id }
  );

  const isLoading = demandsLoading || submissionsLoading;

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
                <div className="space-y-3">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-16 bg-gray-100 rounded"></div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!user) return null;

  const recentDemands = demands.slice(0, 5);
  const recentSubmissions = submissions.slice(0, 5);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recent Market Demands</h2>
          <p className="text-sm text-gray-600">Latest opportunities to fulfill</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentDemands.map((demand) => (
              <div key={demand.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{demand.crop_type}</p>
                  <p className="text-sm text-gray-600">
                    {demand.quantity_required.toLocaleString()} units • {demand.region || 'All regions'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-blue-600">
                    Due: {new Date(demand.deadline).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            {recentDemands.length === 0 && (
              <p className="text-gray-500 text-center py-4">No current demands</p>
            )}
          </div>
          <div className="mt-4">
            <Link 
              href="/farmer/demands" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all demands →
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">My Recent Submissions</h2>
          <p className="text-sm text-gray-600">Track your submitted crop offers</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentSubmissions.map((submission) => (
              <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Submission #{submission.id}</p>
                  <p className="text-sm text-gray-600">
                    {submission.expected_yield.toLocaleString()} units
                  </p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    submission.status === 'submitted' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : submission.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : submission.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {submission.status}
                  </span>
                </div>
              </div>
            ))}
            {recentSubmissions.length === 0 && (
              <p className="text-gray-500 text-center py-4">No submissions yet</p>
            )}
          </div>
          <div className="mt-4">
            <Link 
              href="/farmer/submissions" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all submissions →
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 