import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import { serverFetch } from "@/lib/utils";

type Demand = { 
  id: number; 
  crop_type: string; 
  quantity_required: number; 
  region: string | null; 
  deadline: string;
  status: string;
};

export default async function DemandsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Market Demands</h1>
        <p className="text-gray-600 mt-1">Explore market opportunities and find crops in demand</p>
      </div>

      <div className="grid gap-6">
        <DemandOverview />
        <AllDemands />
        <MarketInsights />
      </div>
    </div>
  );
}

async function DemandOverview() {
  const demandsRes = await serverFetch(`/api/demands`);
  const allDemands: Demand[] = demandsRes.ok ? await demandsRes.json() : [];
  const openDemands = allDemands.filter(d => d.status === 'pending' || d.status === 'open');
  
  const totalQuantityNeeded = openDemands.reduce((sum, d) => sum + d.quantity_required, 0);
  const urgentDemands = openDemands.filter(d => {
    const deadline = new Date(d.deadline);
    const now = new Date();
    const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft <= 7;
  }).length;

  const cropTypes = [...new Set(openDemands.map(d => d.crop_type))];

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Open Demands</p>
              <p className="text-2xl font-bold text-blue-600">{openDemands.length}</p>
              <p className="text-xs text-gray-500">Available opportunities</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Quantity</p>
              <p className="text-2xl font-bold text-green-600">{totalQuantityNeeded.toLocaleString()}</p>
              <p className="text-xs text-gray-500">units needed</p>
            </div>
            <div className="text-3xl">📦</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Urgent Demands</p>
              <p className="text-2xl font-bold text-red-600">{urgentDemands}</p>
              <p className="text-xs text-gray-500">Due within 7 days</p>
            </div>
            <div className="text-3xl">⚡</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Crop Varieties</p>
              <p className="text-2xl font-bold text-purple-600">{cropTypes.length}</p>
              <p className="text-xs text-gray-500">types in demand</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

async function AllDemands() {
  const demandsRes = await serverFetch(`/api/demands`);
  const demands: Demand[] = demandsRes.ok ? await demandsRes.json() : [];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">All Market Demands</h2>
        <p className="text-sm text-gray-600">Complete list of current market requirements</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>ID</TH>
                <TH>Crop Type</TH>
                <TH>Quantity Required</TH>
                <TH>Region</TH>
                <TH>Deadline</TH>
                <TH>Status</TH>
                <TH>Priority</TH>
                <TH>Actions</TH>
              </TR>
            </THead>
            <TBody>
              {demands.map((demand) => {
                const deadline = new Date(demand.deadline);
                const now = new Date();
                const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                
                let priorityColor = 'bg-green-100 text-green-800';
                let priorityText = 'Normal';
                
                if (daysLeft <= 3) {
                  priorityColor = 'bg-red-100 text-red-800';
                  priorityText = 'Critical';
                } else if (daysLeft <= 7) {
                  priorityColor = 'bg-orange-100 text-orange-800';
                  priorityText = 'Urgent';
                } else if (daysLeft <= 14) {
                  priorityColor = 'bg-yellow-100 text-yellow-800';
                  priorityText = 'High';
                }

                return (
                  <TR key={demand.id}>
                    <TD>
                      <span className="font-mono text-sm">#{demand.id}</span>
                    </TD>
                    <TD>
                      <span className="font-medium">{demand.crop_type}</span>
                    </TD>
                    <TD>{demand.quantity_required.toLocaleString()}</TD>
                    <TD>{demand.region || 'All Regions'}</TD>
                    <TD>
                      <div>
                        <div className="font-medium">{deadline.toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">
                          {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                        </div>
                      </div>
                    </TD>
                    <TD>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        demand.status === 'pending' || demand.status === 'open'
                          ? 'bg-blue-100 text-blue-800'
                          : demand.status === 'fulfilled'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {demand.status}
                      </span>
                    </TD>
                    <TD>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColor}`}>
                        {priorityText}
                      </span>
                    </TD>
                    <TD>
                      <Link href="/farmer/submit">
                        <Button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 text-xs">
                          Submit Offer
                        </Button>
                      </Link>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
          {demands.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No demands found at the moment.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

async function MarketInsights() {
  const demandsRes = await serverFetch(`/api/demands`);
  const demands: Demand[] = demandsRes.ok ? await demandsRes.json() : [];
  
  // Group demands by crop type
  const cropDemands = demands.reduce((acc, demand) => {
    if (!acc[demand.crop_type]) {
      acc[demand.crop_type] = { count: 0, totalQuantity: 0 };
    }
    acc[demand.crop_type].count++;
    acc[demand.crop_type].totalQuantity += demand.quantity_required;
    return acc;
  }, {} as Record<string, { count: number; totalQuantity: number }>);

  const topCrops = Object.entries(cropDemands)
    .sort(([,a], [,b]) => b.totalQuantity - a.totalQuantity)
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Market Insights</h2>
        <p className="text-sm text-gray-600">Top demanded crops and farming tips</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium mb-3">Most Demanded Crops</h3>
            <div className="space-y-3">
              {topCrops.map(([cropType, data], idx) => (
                <div key={cropType} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{cropType}</p>
                    <p className="text-sm text-gray-600">{data.count} demands</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-blue-600">{data.totalQuantity.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">units needed</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium mb-3">Farming Tips</h3>
            <div className="space-y-3">
              <div className="bg-green-50 p-3 rounded-lg">
                <h4 className="font-medium text-green-800 mb-1">🌱 Optimal Timing</h4>
                <p className="text-sm text-green-700">
                  Plan your harvest to meet urgent demands for better pricing
                </p>
              </div>
              
              <div className="bg-blue-50 p-3 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-1">📈 Market Focus</h4>
                <p className="text-sm text-blue-700">
                  Focus on high-demand crops shown above for guaranteed sales
                </p>
              </div>
              
              <div className="bg-purple-50 p-3 rounded-lg">
                <h4 className="font-medium text-purple-800 mb-1">🎯 Regional Targeting</h4>
                <p className="text-sm text-purple-700">
                  Check region-specific demands to minimize transportation costs
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
