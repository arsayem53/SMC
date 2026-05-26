"use client";;
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetComplaintsQuery, useUpdateComplaintStatusMutation, useDeleteComplaintMutation } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import ComplaintsTableClient from "./ComplaintsTableClient";

type ComplaintRow = { 
  id: number; 
  customer_name: string; 
  reseller_name: string; 
  reported_price: number; 
  max_allowed_price: number; 
  description: string | null;
  status?: string;
  created_at?: string;
};

export default function ComplaintsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Complaints Management</h1>
        <p className="text-gray-600 mt-1">Monitor and resolve customer complaints about pricing</p>
      </div>

      <div className="grid gap-6">
        <ComplaintsOverview />
        <PendingComplaints />
        <AllComplaints />
      </div>
    </div>
  );
}

function ComplaintsOverview() {
  const { data: complaintsData = [], isLoading, error } = useGetComplaintsQuery({});
  
  // Type assertion since API returns extended complaint data
  const allComplaints = complaintsData as unknown as ComplaintRow[];
  
  if (isLoading) {
    return (
      <div className="grid md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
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
          <p className="text-red-600">Failed to load complaints overview</p>
        </CardContent>
      </Card>
    );
  }
  
  const pendingCount = allComplaints.filter(c => !c.status || c.status === 'pending').length;
  const resolvedCount = allComplaints.length - pendingCount;

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Complaints</p>
              <p className="text-2xl font-bold text-gray-900">{allComplaints.length}</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-orange-600">{pendingCount}</p>
            </div>
            <div className="text-3xl">⏳</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Resolved</p>
              <p className="text-2xl font-bold text-green-600">{resolvedCount}</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PendingComplaints() {
  const { data: complaintsData = [], isLoading, error } = useGetComplaintsQuery({});
  const [updateComplaintStatus] = useUpdateComplaintStatusMutation();
  const [deleteComplaint] = useDeleteComplaintMutation();
  const { addToast } = useToast();
  
  // Type assertion since API returns extended complaint data
  const allComplaints = complaintsData as unknown as ComplaintRow[];
  const complaints = allComplaints.filter(c => !c.status || c.status === 'pending');

  const handleResolve = async (id: number, customer_name: string) => {
    try {
      await updateComplaintStatus({ id, status: 'resolved' }).unwrap();
      addToast({
        type: 'success',
        message: `Complaint from ${customer_name} resolved successfully!`
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to resolve complaint'
      });
    }
  };

  const handleDelete = async (id: number, customer_name: string) => {
    if (!confirm(`Are you sure you want to delete the complaint from ${customer_name}?`)) {
      return;
    }

    try {
      await deleteComplaint(id).unwrap();
      addToast({
        type: 'success',
        message: 'Complaint deleted successfully!'
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        message: err?.data?.error || 'Failed to delete complaint'
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Pending Complaints</h2>
          <p className="text-sm text-gray-600">Complaints requiring immediate attention</p>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load pending complaints</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Pending Complaints</h2>
        <p className="text-sm text-gray-600">Complaints requiring immediate attention</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>ID</TH>
                <TH>Customer</TH>
                <TH>Reseller</TH>
                <TH>Reported Price</TH>
                <TH>Max Allowed</TH>
                <TH>Violation</TH>
                <TH>Description</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {complaints.map((complaint) => {
                const reportedPrice = Number(complaint.reported_price) || 0;
                const maxAllowedPrice = Number(complaint.max_allowed_price) || 0;
                const violation = reportedPrice - maxAllowedPrice;
                const violationPercent = maxAllowedPrice > 0 ? ((violation / maxAllowedPrice) * 100).toFixed(1) : '0.0';
                
                return (
                  <TR key={complaint.id}>
                    <TD>{complaint.id}</TD>
                    <TD>
                      <span className="font-medium">{complaint.customer_name}</span>
                    </TD>
                    <TD>
                      <span className="font-medium">{complaint.reseller_name}</span>
                    </TD>
                    <TD>
                      <span className="text-red-600 font-medium">
                        ৳{reportedPrice.toFixed(2)}
                      </span>
                    </TD>
                    <TD>৳{maxAllowedPrice.toFixed(2)}</TD>
                    <TD>
                      <span className="text-red-600 font-medium">
                        +৳{violation.toFixed(2)} ({violationPercent}%)
                      </span>
                    </TD>
                    <TD className="max-w-[200px]">
                      <span className="truncate block" title={complaint.description || ''}>
                        {complaint.description || '-'}
                      </span>
                    </TD>
                    <TD>
                      <div className="flex space-x-2">
                        <button 
                          className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                          onClick={() => handleResolve(complaint.id, complaint.customer_name)}
                        >
                          Resolve
                        </button>
                        <button 
                          className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                          onClick={() => handleDelete(complaint.id, complaint.customer_name)}
                        >
                          Delete
                        </button>
                      </div>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
          {complaints.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              🎉 No pending complaints! Great job keeping prices in check.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AllComplaints() {
  return <ComplaintsTableClient />;
}
