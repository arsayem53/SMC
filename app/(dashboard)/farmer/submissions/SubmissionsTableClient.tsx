"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { useGetUserProfileQuery, useGetFarmerSubmissionsQuery, useDeleteSubmissionMutation, type SubmissionFromDB } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import EditSubmissionForm from "../parts/EditSubmissionForm";

export default function SubmissionsTableClient() {
  const { data: user } = useGetUserProfileQuery();
  const { data: submissions = [], isLoading, error } = useGetFarmerSubmissionsQuery(
    user?.id?.toString() || '',
    {
      skip: !user?.id // Skip the query if user ID is not available
    }
  );
  
  const [deleteSubmission] = useDeleteSubmissionMutation();
  const { addToast } = useToast();
  const [editingSubmission, setEditingSubmission] = useState<SubmissionFromDB | null>(null);

  const handleDelete = async (submission: SubmissionFromDB) => {
    if (!confirm(`Are you sure you want to delete submission #${submission.id}?`)) {
      return;
    }
    
    try {
      await deleteSubmission(submission.id).unwrap();
      addToast({
        type: 'success',
        message: `Submission #${submission.id} deleted successfully!`
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to delete submission. Please try again.'
      });
      console.error('Delete failed:', err);
    }
  };

  const handleEditSuccess = () => {
    setEditingSubmission(null);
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
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (submission: SubmissionFromDB) => submission.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'submitted' 
            ? 'bg-yellow-100 text-yellow-800'
            : value === 'approved'
            ? 'bg-green-100 text-green-800'
            : value === 'rejected'
            ? 'bg-red-100 text-red-800'
            : value === 'harvested'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {value}
        </span>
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
                onClick={() => setEditingSubmission(submission)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 text-xs"
              >
                Edit
              </Button>
              <Button
                onClick={() => handleDelete(submission)}
                className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 text-xs"
              >
                Delete
              </Button>
            </>
          )}
          {submission.status !== 'submitted' && (
            <span className="text-xs text-gray-500 px-2 py-1">
              {submission.status === 'approved' ? 'In review' : 
               submission.status === 'rejected' ? 'Rejected' : 
               'No actions available'}
            </span>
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
            <div className="text-xs text-gray-500">
              {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        );
      }
    }
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">My Submissions</h2>
          <p className="text-sm text-gray-600">Track your submitted proposals</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-gray-500">Loading submissions...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">My Submissions</h2>
          <p className="text-sm text-gray-600">Track your submitted proposals</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-red-500">Failed to load submissions. Please try again.</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {editingSubmission && (
        <EditSubmissionForm
          submission={editingSubmission}
          onSuccess={handleEditSuccess}
          onCancel={() => setEditingSubmission(null)}
        />
      )}
      
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">My Submissions</h2>
          <p className="text-sm text-gray-600">Track and manage your submitted proposals</p>
        </CardHeader>
        <CardContent>
          <EnhancedTable
            data={submissions}
            columns={columns}
            searchPlaceholder="Search submissions by status, crop type, or location..."
            emptyMessage="No submissions found. Submit your first proposal to get started."
          />
        </CardContent>
      </Card>
    </div>
  );
}
