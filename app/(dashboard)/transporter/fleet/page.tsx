"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useGetUserProfileQuery, useGetFleetQuery } from "@/lib/api";
import { FleetTableClient } from "./FleetTableClient";
import VehicleForm from "../parts/VehicleForm";
import DriverForm from "../parts/DriverForm";

export default function FleetPage() {
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showDriverForm, setShowDriverForm] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fleet Management</h1>
          <p className="text-gray-600">Manage your vehicles and drivers</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="secondary" onClick={() => setShowVehicleForm(true)}>
            Add Vehicle
          </Button>
          <Button onClick={() => setShowDriverForm(true)}>
            Add Driver
          </Button>
        </div>
      </div>

      {/* Add Vehicle Form Modal */}
      {showVehicleForm && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Add New Vehicle</h2>
              <Button variant="secondary" onClick={() => setShowVehicleForm(false)}>
                Cancel
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <VehicleForm onSuccess={() => setShowVehicleForm(false)} />
          </CardContent>
        </Card>
      )}

      {/* Add Driver Form Modal */}
      {showDriverForm && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Add New Driver</h2>
              <Button variant="secondary" onClick={() => setShowDriverForm(false)}>
                Cancel
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <DriverForm onSuccess={() => setShowDriverForm(false)} />
          </CardContent>
        </Card>
      )}

      <FleetOverview />
      <FleetManagement />
      <MaintenanceSchedule />
    </div>
  );
}

function FleetOverview() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: fleetData, isLoading: fleetLoading, error } = useGetFleetQuery({});

  if (isLoading || fleetLoading) return <div>Loading fleet overview...</div>;
  if (!user) return <div>Please log in to view fleet</div>;
  if (error) return <div>Error loading fleet data</div>;

  const stats = fleetData?.stats || {
    total_vehicles: 0,
    active_vehicles: 0,
    maintenance_due: 0,
    total_drivers: 0,
    available_drivers: 0,
  };

  const fleet_utilization = stats.total_vehicles > 0 
    ? Math.round((stats.active_vehicles / stats.total_vehicles) * 100) 
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Vehicles</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_vehicles}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">🚛</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Fleet size</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Vehicles</p>
              <p className="text-2xl font-bold text-green-600">{stats.active_vehicles}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 text-sm">✅</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Currently in service</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Maintenance Due</p>
              <p className="text-2xl font-bold text-orange-600">{stats.maintenance_due}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 text-sm">🔧</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Needs attention</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Drivers</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total_drivers}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-purple-600 text-sm">👨‍💼</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Team size</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Available Drivers</p>
              <p className="text-2xl font-bold text-blue-600">{stats.available_drivers}</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm">⭐</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Ready for assignment</p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Fleet Utilization</p>
              <p className="text-2xl font-bold text-indigo-600">{fleet_utilization}%</p>
            </div>
            <div className="ml-auto">
              <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                <span className="text-indigo-600 text-sm">📊</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Efficiency rate</p>
        </CardContent>
      </Card>
    </div>
  );
}

function FleetManagement() {
  const { data: user, isLoading } = useGetUserProfileQuery();
  const { data: fleetData, isLoading: fleetLoading, error } = useGetFleetQuery({});

  if (isLoading || fleetLoading) return <div>Loading fleet data...</div>;
  if (!user) return <div>Please log in to view fleet</div>;
  if (error) return <div>Error loading fleet data</div>;

  return (
    <FleetTableClient 
      vehicles={fleetData?.vehicles || []} 
      drivers={fleetData?.drivers || []}
    />
  );
}

function MaintenanceSchedule() {
  const { data: user, isLoading } = useGetUserProfileQuery();

  if (isLoading) return <div>Loading maintenance schedule...</div>;
  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Maintenance Schedule</h3>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">2</div>
              <div className="text-sm text-red-800">Overdue</div>
              <div className="text-xs text-red-600 mt-1">Immediate attention needed</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">3</div>
              <div className="text-sm text-yellow-800">This Week</div>
              <div className="text-xs text-yellow-600 mt-1">Schedule maintenance</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">4</div>
              <div className="text-sm text-green-800">Next Month</div>
              <div className="text-xs text-green-600 mt-1">Plan ahead</div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-800 mb-2">🔧 Maintenance Tips</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Regular oil changes extend engine life</li>
              <li>• Check tire pressure weekly for better fuel efficiency</li>
              <li>• Schedule brake inspections every 6 months</li>
              <li>• Keep maintenance records for warranty claims</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
