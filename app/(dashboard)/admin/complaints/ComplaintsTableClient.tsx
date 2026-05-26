"use client";;
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { useGetComplaintsQuery, type ComplaintFromDB } from "@/lib/api";

export default function ComplaintsTableClient() {
  const { data: complaints = [], isLoading, error } = useGetComplaintsQuery({});

  const columns = [
    {
      key: "id",
      header: "ID",
      accessor: (complaint: ComplaintFromDB) => complaint.id,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono text-sm">#{value}</span>
      ),
    },
    {
      key: "type",
      header: "Type",
      accessor: (complaint: ComplaintFromDB) => complaint.type,
      sortable: true,
      filterable: true,
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "description",
      header: "Description",
      accessor: (complaint: ComplaintFromDB) => complaint.description,
      sortable: true,
      render: (value: string) => (
        <div className="max-w-xs truncate" title={value}>
          {value}
        </div>
      ),
    },
    {
      key: "priority",
      header: "Priority",
      accessor: (complaint: ComplaintFromDB) => complaint.priority,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            value === "high"
              ? "bg-red-100 text-red-800"
              : value === "medium"
              ? "bg-yellow-100 text-yellow-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      accessor: (complaint: ComplaintFromDB) => complaint.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            value === "pending"
              ? "bg-yellow-100 text-yellow-800"
              : value === "resolved"
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Created",
      accessor: (complaint: ComplaintFromDB) => complaint.created_at,
      sortable: true,
      render: (value: string) => {
        const date = new Date(value);
        return (
          <div>
            <div className="font-medium">{date.toLocaleDateString()}</div>
            <div className="text-xs text-gray-500">
              {date.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">All Complaints</h2>
          <p className="text-sm text-gray-600">
            Monitor and manage customer complaints
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-gray-500">Loading complaints...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">All Complaints</h2>
          <p className="text-sm text-gray-600">
            Monitor and manage customer complaints
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <div className="text-red-500">
              Failed to load complaints. Please try again.
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">All Complaints</h2>
        <p className="text-sm text-gray-600">
          Monitor and manage customer complaints
        </p>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={complaints}
          columns={columns}
          searchPlaceholder="Search complaints by type, status, or description..."
          emptyMessage="No complaints found."
        />
      </CardContent>
    </Card>
  );
}
