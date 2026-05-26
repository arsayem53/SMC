"use client";;
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import {
  useGetDemandsQuery,
  useGetInventoryQuery,
  useGetComplaintsQuery,
  useGetSubmissionsQuery,
  type InventoryItem,
  type ComplaintFromDB,
} from "@/lib/api";

export default function AdminHomePage() {
  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome to the SMC platform administration center
        </p>
      </div>
      <OverviewCards />
      <QuickActions />
      <RecentActivity />
    </div>
  );
}

function OverviewCards() {
  const { data: demands = [], isLoading: demandsLoading } = useGetDemandsQuery(
    {}
  );
  const { data: inventoryData, isLoading: inventoryLoading } =
    useGetInventoryQuery();
  const { data: complaintsData = [], isLoading: complaintsLoading } =
    useGetComplaintsQuery({});
  const { data: submissions = [], isLoading: submissionsLoading } =
    useGetSubmissionsQuery({});

  // Safely extract data - handle the actual API response structure
  const inventory: InventoryItem[] = inventoryData?.items || [];
  const complaints: ComplaintFromDB[] = Array.isArray(complaintsData)
    ? complaintsData
    : [];

  const isLoading =
    demandsLoading ||
    inventoryLoading ||
    complaintsLoading ||
    submissionsLoading;

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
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

  const pendingDemands = demands.filter((d) => d.status === "open").length;
  const availableInventory = inventory.filter(
    (i) => i.status === "in_storage"
  ).length;
  const totalQuantity = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const pendingComplaints = complaints.length; // All complaints from the filtered query
  const pendingSubmissions = submissions.filter(
    (s) => s.status === "submitted"
  ).length;

  return (
    <div className="grid md:grid-cols-5 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Demands</p>
              <p className="text-2xl font-bold text-blue-600">
                {demands.length}
              </p>
              <p className="text-xs text-gray-500">{pendingDemands} open</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Inventory Items
              </p>
              <p className="text-2xl font-bold text-green-600">
                {inventory.length}
              </p>
              <p className="text-xs text-gray-500">
                {availableInventory} in storage
              </p>
            </div>
            <div className="text-3xl">📦</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Total Quantity
              </p>
              <p className="text-2xl font-bold text-purple-600">
                {totalQuantity.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">units in stock</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Farmer Submissions
              </p>
              <p className="text-2xl font-bold text-emerald-600">
                {submissions.length}
              </p>
              <p className="text-xs text-gray-500">
                {pendingSubmissions} pending review
              </p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">
                Pending Complaints
              </p>
              <p className="text-2xl font-bold text-red-600">
                {pendingComplaints}
              </p>
              <p className="text-xs text-gray-500">require attention</p>
            </div>
            <div className="text-3xl">⚠️</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      title: "Manage Demands",
      description: "Create and monitor crop demands",
      href: "/admin/demands",
      icon: "📊",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100",
    },
    {
      title: "View Inventory",
      description: "Check available crop inventory",
      href: "/admin/inventory",
      icon: "📦",
      color: "bg-green-50 border-green-200 hover:bg-green-100",
    },
    {
      title: "Farmer Submissions",
      description: "Review farmer crop submissions",
      href: "/admin/submissions",
      icon: "🌾",
      color: "bg-emerald-50 border-emerald-200 hover:bg-emerald-100",
    },
    {
      title: "Handle Complaints",
      description: "Review and resolve complaints",
      href: "/admin/complaints",
      icon: "⚠️",
      color: "bg-red-50 border-red-200 hover:bg-red-100",
    },
    {
      title: "Manage Allocations",
      description: "Allocate inventory to resellers",
      href: "/admin/allocations",
      icon: "🎯",
      color: "bg-orange-50 border-orange-200 hover:bg-orange-100",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <p className="text-gray-600">Access key administrative functions</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-3 gap-4">
          {actions.map((action, idx) => (
            <Link
              key={idx}
              href={action.href}
              className={`block p-4 rounded-lg border-2 transition-colors ${action.color}`}
            >
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{action.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {action.title}
                  </h3>
                  <p className="text-sm text-gray-600">{action.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivity() {
  const { data: demands = [], isLoading, error } = useGetDemandsQuery({});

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

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-red-600">Failed to load recent activity</p>
        </CardContent>
      </Card>
    );
  }

  // Get the 5 most recent demands
  const recentDemands = [...demands]
    .sort((a, b) => {
      // Sort by created_at if available, otherwise by deadline
      if (a.created_at && b.created_at) {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      return new Date(b.deadline).getTime() - new Date(a.deadline).getTime();
    })
    .slice(0, 5);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recent Demands</h2>
          <p className="text-sm text-gray-600">
            Latest crop demands in the system
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentDemands.map((demand) => (
              <div
                key={demand.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium">{demand.crop_type}</p>
                  <p className="text-sm text-gray-600">
                    {demand.quantity_required.toLocaleString()} units •{" "}
                    {demand.region || "All regions"}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    demand.status === "open"
                      ? "bg-yellow-100 text-yellow-800"
                      : demand.status === "closed"
                      ? "bg-red-100 text-red-800"
                      : "bg-green-100 text-green-800"
                  }`}
                >
                  {demand.status}
                </span>
              </div>
            ))}
            {recentDemands.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                No recent demands
              </p>
            )}
          </div>
          <div className="mt-4">
            <Link
              href="/admin/demands"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all demands →
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">System Status</h2>
          <p className="text-sm text-gray-600">
            Current platform health and metrics
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium text-green-800">Platform Status</p>
                <p className="text-sm text-green-600">
                  All systems operational
                </p>
              </div>
              <span className="text-green-600 font-medium">🟢 Healthy</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <div>
                <p className="font-medium text-blue-800">Active Users</p>
                <p className="text-sm text-blue-600">Currently online</p>
              </div>
              <span className="text-blue-600 font-medium">25</span>
            </div>

            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <div>
                <p className="font-medium text-orange-800">Pending Actions</p>
                <p className="text-sm text-orange-600">Require attention</p>
              </div>
              <span className="text-orange-600 font-medium">3</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
