"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Badge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useGetSubmissionsQuery, useUpdateSubmissionStatusMutation, type SubmissionFromDB } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

export default function SubmissionsTableClient() {
  const { data: submissions = [], isLoading, error } = useGetSubmissionsQuery({});
  const [updateStatus] = useUpdateSubmissionStatusMutation();
  const { addToast } = useToast();

  const handleStatusUpdate = async (submissionId: number, newStatus: string, farmerName: string, cropType: string) => {
    try {
      await updateStatus({ id: submissionId.toString(), status: newStatus }).unwrap();
      addToast({
        type: 'success',
        message: `${farmerName}'s ${cropType} submission ${newStatus} successfully!`
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || `Failed to update submission status`
      });
      console.error('Failed to update submission status:', err);
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'ID',
      accessor: (submission: SubmissionFromDB) => submission.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      )
    },
    {
      key: 'farmer_name',
      header: 'Farmer',
      accessor: (submission: SubmissionFromDB) => submission.farmer_name || `Farmer ${submission.farmer_id}`,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'crop_type',
      header: 'Crop Type',
      accessor: (submission: SubmissionFromDB) => submission.crop_type || 'N/A',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="font-medium capitalize">{value}</span>
      )
    },
    {
      key: 'expected_yield',
      header: 'Expected Yield',
      accessor: (submission: SubmissionFromDB) => submission.expected_yield,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono">{value.toLocaleString()} kg</span>
      )
    },
    {
      key: 'harvest_date',
      header: 'Harvest Date',
      accessor: (submission: SubmissionFromDB) => submission.harvest_date,
      sortable: true,
      render: (value: string) => {
        const date = new Date(value);
        const now = new Date();
        const isOverdue = date < now;
        return (
          <div>
            <div className="font-medium">{date.toLocaleDateString()}</div>
            <div className={`text-xs ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
              {isOverdue ? 'Overdue' : 'Upcoming'}
            </div>
          </div>
        );
      }
    },
    {
      key: 'location',
      header: 'Location',
      accessor: (submission: SubmissionFromDB) => submission.location || submission.region || 'N/A',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (submission: SubmissionFromDB) => submission.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge
          variant={
            value === 'submitted' ? 'warning' :
            value === 'approved' ? 'success' :
            value === 'harvested' ? 'default' :
            'danger'
          }
        >
          {value}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: (submission: SubmissionFromDB) => submission,
      render: (submission: SubmissionFromDB) => (
        <div className="flex space-x-2">
          {submission.status === 'submitted' && (
            <>
              <Button
                onClick={() => handleStatusUpdate(submission.id, 'approved', submission.farmer_name || 'Farmer', submission.crop_type || 'crop')}
                className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 text-xs"
              >
                Approve
              </Button>
              <Button
                onClick={() => handleStatusUpdate(submission.id, 'rejected', submission.farmer_name || 'Farmer', submission.crop_type || 'crop')}
                className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 text-xs"
              >
                Reject
              </Button>
            </>
          )}
          {submission.status === 'approved' && (
            <Button
              onClick={() => handleStatusUpdate(submission.id, 'harvested', submission.farmer_name || 'Farmer', submission.crop_type || 'crop')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 text-xs"
            >
              Mark Harvested
            </Button>
          )}
        </div>
      )
    },
    {
      key: 'created_at',
      header: 'Submitted',
      accessor: (submission: SubmissionFromDB) => submission.created_at,
      sortable: true,
      render: (value: string) => {
        const date = new Date(value);
        return (
          <div>
            <div className="font-medium">{date.toLocaleDateString()}</div>
            <div className="text-xs text-gray-500">{date.toLocaleTimeString()}</div>
          </div>
        );
      }
    }
  ];

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load submissions. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">All Farmer Submissions</h2>
        <p className="text-sm text-gray-600">Search, filter, and manage farmer crop submissions</p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={submissions}
          columns={columns}
          emptyMessage="No submissions found."
        />
      </CardContent>
    </Card>
  );
}
