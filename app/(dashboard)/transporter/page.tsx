"use client";;
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useGetUserProfileQuery } from "@/lib/api";

type TransporterStats = {
  active_bids: number;
  won_contracts: number;
  total_revenue: number;
  fleet_utilization: number;
  completed_jobs: number;
  rating: number;
};

type RecentJob = {
  id: number;
  title: string;
  status: string;
  pickup_location: string;
  delivery_location: string;
  scheduled_date: string;
  amount: number;
};

export default function TransporterHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Transporter Dashboard
        </h1>
        <p className="text-gray-600">
          Manage your transportation business and track performance
        </p>
      </div>

      <TransporterOverview />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentJobs />
        <QuickActions />
      </div>
      <PerformanceMetrics />
    </div>
  );
}

function TransporterOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading overview...</div>;
  if (!user) return null;

  // Mock data - in real app, fetch from API
  const stats: TransporterStats = {
    active_bids: 8,
    won_contracts: 23,
    total_revenue: 485000,
    fleet_utilization: 78,
    completed_jobs: 156,
    rating: 4.6,
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Bids</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.active_bids}
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">📋</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">3 pending responses</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Won Contracts</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.won_contracts}
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">🏆</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">67% win rate</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                ৳{stats.total_revenue.toLocaleString()}
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">💰</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">+15% this month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Fleet Utilization
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.fleet_utilization}%
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 text-sm">🚛</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">7/9 vehicles active</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Completed Jobs
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.completed_jobs}
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <span className="text-indigo-600 text-sm">✅</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">12 this month</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Rating</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.rating}/5
              </p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 text-sm">⭐</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Based on 89 reviews</p>
        </CardContent>
      </Card>
    </div>
  );
}

function RecentJobs() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading recent jobs...</div>;
  if (!user) return null;

  // Mock data - in real app, fetch from API
  const jobs: RecentJob[] = [
    {
      id: 1,
      title: "Rice Transport - Delhi to Mumbai",
      status: "in_progress",
      pickup_location: "Delhi",
      delivery_location: "Mumbai",
      scheduled_date: new Date().toISOString(),
      amount: 25000,
    },
    {
      id: 2,
      title: "Wheat Transport - Punjab to Rajasthan",
      status: "scheduled",
      pickup_location: "Punjab",
      delivery_location: "Rajasthan",
      scheduled_date: new Date(Date.now() + 86400000).toISOString(),
      amount: 18500,
    },
    {
      id: 3,
      title: "Corn Transport - UP to Gujarat",
      status: "completed",
      pickup_location: "Uttar Pradesh",
      delivery_location: "Gujarat",
      scheduled_date: new Date(Date.now() - 86400000).toISOString(),
      amount: 22000,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Recent Jobs</h2>
        <p className="text-sm text-gray-600">
          Your latest transportation assignments
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium">{job.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {job.pickup_location} → {job.delivery_location}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(job.scheduled_date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={
                      job.status === "completed"
                        ? "success"
                        : job.status === "in_progress"
                        ? "warning"
                        : "info"
                    }
                  >
                    {job.status.replace("_", " ")}
                  </Badge>
                  <p className="text-sm font-semibold mt-1">
                    ৳{job.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <a
            href="/transporter/jobs"
            className="text-blue-600 hover:underline text-sm"
          >
            View all jobs →
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <p className="text-sm text-gray-600">Frequently used operations</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <a
            href="/transporter/tenders"
            className="p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-blue-600 text-sm">📋</span>
              </div>
              <p className="font-medium text-blue-900">View Tenders</p>
              <p className="text-xs text-blue-700">Browse active tenders</p>
            </div>
          </a>

          <a
            href="/transporter/bids"
            className="p-4 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-colors"
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-green-600 text-sm">🤝</span>
              </div>
              <p className="font-medium text-green-900">My Bids</p>
              <p className="text-xs text-green-700">Track bid status</p>
            </div>
          </a>

          <a
            href="/transporter/fleet"
            className="p-4 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors"
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-purple-600 text-sm">🚛</span>
              </div>
              <p className="font-medium text-purple-900">Fleet Status</p>
              <p className="text-xs text-purple-700">Manage vehicles</p>
            </div>
          </a>

          <a
            href="/transporter/jobs"
            className="p-4 bg-orange-50 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors"
          >
            <div className="text-center">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <span className="text-orange-600 text-sm">📦</span>
              </div>
              <p className="font-medium text-orange-900">Active Jobs</p>
              <p className="text-xs text-orange-700">Current deliveries</p>
            </div>
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function PerformanceMetrics() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Monthly Performance</h3>
          <p className="text-sm text-gray-600">Current month statistics</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-medium">Jobs Completed</span>
              <span className="font-semibold">12/15</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-600 h-2 rounded-full"
                style={{ width: "80%" }}
              ></div>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">On-Time Delivery</span>
              <span className="font-semibold">94%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: "94%" }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Fleet Status</h3>
          <p className="text-sm text-gray-600">Vehicle availability</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Available</span>
              </div>
              <span className="font-semibold">4 vehicles</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>In Transit</span>
              </div>
              <span className="font-semibold">3 vehicles</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>Maintenance</span>
              </div>
              <span className="font-semibold">2 vehicles</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Revenue Breakdown</h3>
          <p className="text-sm text-gray-600">This month{"'"}s earnings</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>Long Distance</span>
              <span className="font-semibold">৳185,000</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Local Transport</span>
              <span className="font-semibold">৳95,000</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Express Delivery</span>
              <span className="font-semibold">৳65,000</span>
            </div>
            <div className="border-t pt-2 mt-2">
              <div className="flex items-center justify-between font-semibold">
                <span>Total</span>
                <span>৳345,000</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
