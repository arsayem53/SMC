"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { useGetSubmissionsQuery, useUpdateSubmissionStatusMutation } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import SubmissionsTableClient from "./SubmissionsTableClient";

export default function AdminSubmissionsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Farmer Submissions</h1>
        <p className="text-gray-600 mt-1">Review and manage farmer crop submissions</p>
      </div>
      
      <div className="grid gap-6">
        <SubmissionsOverview />
        <SubmissionsTableClient />
      </div>
    </div>
  );
}

function SubmissionsOverview() {
  const { data: submissions = [], isLoading } = useGetSubmissionsQuery({});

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

  const totalSubmissions = submissions.length;
  const submittedCount = submissions.filter(s => s.status === 'submitted').length;
  const approvedCount = submissions.filter(s => s.status === 'approved').length;
  const rejectedCount = submissions.filter(s => s.status === 'rejected').length;
  const harvestedCount = submissions.filter(s => s.status === 'harvested').length;
  const totalExpectedYield = submissions.reduce((sum, s) => sum + s.expected_yield, 0);

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Submissions</p>
              <p className="text-2xl font-bold text-blue-600">{totalSubmissions}</p>
              <p className="text-xs text-gray-500">all time</p>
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
              <p className="text-2xl font-bold text-yellow-600">{submittedCount}</p>
              <p className="text-xs text-gray-500">awaiting approval</p>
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
              <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
              <p className="text-xs text-gray-500">{harvestedCount} harvested</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Expected Yield</p>
              <p className="text-2xl font-bold text-purple-600">{totalExpectedYield.toLocaleString()}</p>
              <p className="text-xs text-gray-500">kg total</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
