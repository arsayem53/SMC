"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetUserProfileQuery, useGetFarmerSubmissionsQuery, type SubmissionFromDB } from "@/lib/api";
import SubmissionsTableClient from "./SubmissionsTableClient";

export default function SubmissionsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Submissions</h1>
        <p className="text-gray-600 mt-1">Track and manage your crop submissions</p>
      </div>

      <div className="grid gap-6">
        <SubmissionOverview />
        <AllSubmissions />
        <SubmissionTips />
      </div>
    </div>
  );
}

function SubmissionOverview() {
  const { data: user } = useGetUserProfileQuery();
  const { data: submissions = [], isLoading, error } = useGetFarmerSubmissionsQuery(
    user?.id?.toString() || '',
    {
      skip: !user?.id // Skip the query if user ID is not available
    }
  );

  if (!user || isLoading) {
    return (
      <div className="grid md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load submission overview</p>
        </CardContent>
      </Card>
    );
  }

  const pendingSubmissions = submissions.filter(s => s.status === 'submitted').length;
  const approvedSubmissions = submissions.filter(s => s.status === 'approved').length;
  const rejectedSubmissions = submissions.filter(s => s.status === 'rejected').length;
  const totalYield = submissions.reduce((sum, s) => sum + (s.expected_yield || 0), 0);

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Submissions</p>
              <p className="text-2xl font-bold text-blue-600">{submissions.length}</p>
              <p className="text-xs text-gray-500">All time</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Pending Review</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingSubmissions}</p>
              <p className="text-xs text-gray-500">Awaiting approval</p>
            </div>
            <div className="text-3xl">⏳</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">{approvedSubmissions}</p>
              <p className="text-xs text-gray-500">Ready for harvest</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Yield</p>
              <p className="text-2xl font-bold text-purple-600">{totalYield.toLocaleString()}</p>
              <p className="text-xs text-gray-500">expected units</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AllSubmissions() {
  return <SubmissionsTableClient />;
}

function SubmissionTips() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Submission Tips & Status Guide</h2>
        <p className="text-sm text-gray-600">Understanding the submission process</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium mb-3">📊 Status Meanings</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Submitted
                </span>
                <span className="text-sm text-gray-600">Under admin review</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Approved
                </span>
                <span className="text-sm text-gray-600">Accepted for procurement</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  Rejected
                </span>
                <span className="text-sm text-gray-600">Not suitable for current needs</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Harvested
                </span>
                <span className="text-sm text-gray-600">Successfully harvested and delivered</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="font-medium mb-3">🏆 Quality Grades</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                  Grade A
                </span>
                <span className="text-sm text-gray-600">Premium quality, highest price</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                  Grade B
                </span>
                <span className="text-sm text-gray-600">Good quality, standard price</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="px-3 py-1 rounded text-xs font-medium bg-orange-100 text-orange-800">
                  Grade C
                </span>
                <span className="text-sm text-gray-600">Acceptable quality, lower price</span>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-1">💡 Pro Tip</h4>
              <p className="text-sm text-blue-700">
                Maintain consistent Grade A quality to build trust and secure premium pricing for future submissions.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
