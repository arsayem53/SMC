"use client";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetJobsQuery } from "@/lib/api";
import JobsTableClient from "./JobsTableClient";

export default function JobsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transport Jobs</h1>
          <p className="text-gray-600">Manage your active and completed transportation jobs</p>
        </div>
        <Button>Create Job</Button>
      </div>

      <JobOverview />
      <JobsManagement />
      <JobMetrics />
    </div>
  );
}

function JobOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: jobData, isLoading: jobsLoading, error } = useGetJobsQuery({});

  if (isLoading || jobsLoading) return <div>Loading job overview...</div>;
  if (!user) return <div>Please log in to view jobs</div>;
  if (error) return <div>Error loading jobs data</div>;

  const stats = jobData?.stats || {
    active_jobs: 0,
    completed_this_month: 0,
    on_time_delivery: 0,
    total_revenue: 0
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Jobs</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active_jobs}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">🚛</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Currently in progress</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed (Month)</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed_this_month}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">✅</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">This month&apos;s deliveries</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">On-Time Delivery</p>
              <p className="text-2xl font-bold text-purple-600">{stats.on_time_delivery}%</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">⏰</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Delivery performance</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-orange-600">৳{stats.total_revenue.toLocaleString()}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 text-sm">💰</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Total earnings</p>
        </CardContent>
      </Card>
    </div>
  );
}

function JobsManagement() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: jobData, isLoading: jobsLoading, error } = useGetJobsQuery({});

  if (isLoading || jobsLoading) return <div>Loading jobs...</div>;
  if (!user) return <div>Please log in to view jobs</div>;
  if (error) return <div>Error loading jobs</div>;

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Active Jobs</h3>
      </CardHeader>
      <CardContent>
        {jobData?.jobs && jobData.jobs.length > 0 ? (
          <JobsTableClient jobs={jobData.jobs} />
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No active jobs found.</p>
            <Button className="mt-4">Create First Job</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function JobMetrics() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading metrics...</div>;
  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Job Performance Metrics</h3>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">4.2 hrs</div>
            <div className="text-sm text-gray-600">Average Job Duration</div>
            <div className="text-xs text-gray-500 mt-1">From pickup to delivery</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">₹2,850</div>
            <div className="text-sm text-gray-600">Average Job Value</div>
            <div className="text-xs text-gray-500 mt-1">Per completed job</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">92%</div>
            <div className="text-sm text-gray-600">Customer Satisfaction</div>
            <div className="text-xs text-gray-500 mt-1">Based on ratings</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <h4 className="font-medium text-green-800 mb-2">🎯 Performance Tips</h4>
          <ul className="text-sm text-green-700 space-y-1">
            <li>• Maintain regular communication with clients during transport</li>
            <li>• Use GPS tracking to optimize routes and reduce delays</li>
            <li>• Regular vehicle maintenance improves reliability</li>
            <li>• Document deliveries with photos for quality assurance</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
