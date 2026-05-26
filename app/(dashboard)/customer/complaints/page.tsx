"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetComplaintsQuery } from "@/lib/api";
import ComplaintFormComponent from "../parts/ComplaintForm";

export default function ComplaintsPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Price Complaints</h1>
        <p className="text-gray-600 mt-1">Report pricing violations and track your complaint status</p>
      </div>

      <div className="grid gap-6">
        <NewComplaintForm />
        <MyComplaints />
        <ComplaintGuidelines />
      </div>
    </div>
  );
}

function NewComplaintForm() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Submit New Complaint</h2>
        <p className="text-sm text-gray-600">Report a reseller for charging above the maximum allowed price</p>
      </CardHeader>
      <CardContent>
        <ComplaintFormComponent />
      </CardContent>
    </Card>
  );
}

function MyComplaints() {
  const { data: complaints = [], isLoading, error } = useGetComplaintsQuery({});

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">My Complaints</h2>
        <p className="text-sm text-gray-600">Track the status of your submitted complaints</p>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="animate-pulse">
            <div className="h-64 bg-gray-100 rounded"></div>
          </div>
        )}

        {error && (
          <div className="text-red-600 bg-red-50 p-4 rounded-lg">
            Failed to load your complaints
          </div>
        )}

        {!isLoading && !error && (
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>ID</TH>
                  <TH>Reseller</TH>
                  <TH>Reported Price</TH>
                  <TH>Max Allowed</TH>
                  <TH>Violation Amount</TH>
                  <TH>Status</TH>
                  <TH>Submitted</TH>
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
                      <TD>
                        <span className="font-mono text-sm">#{complaint.id}</span>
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
                        <div className="text-red-600 font-medium">
                          <div>+৳{violation.toFixed(2)}</div>
                          <div className="text-xs">({violationPercent}% over)</div>
                        </div>
                      </TD>
                      <TD>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          complaint.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : complaint.status === 'resolved'
                            ? 'bg-green-100 text-green-800'
                            : complaint.status === 'investigating'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {complaint.status || 'pending'}
                        </span>
                      </TD>
                      <TD>
                        <span className="text-sm text-gray-600">
                          {complaint.created_at ? new Date(complaint.created_at).toLocaleDateString() : 'Recently'}
                        </span>
                      </TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
            {complaints.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                You haven{"'"}t submitted any complaints yet.
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ComplaintGuidelines() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Complaint Guidelines</h2>
        <p className="text-sm text-gray-600">Important information about filing complaints</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">📝 How to File a Complaint</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Ensure you have proof of the price charged (receipt, screenshot, etc.)</li>
              <li>• Verify the maximum allowed price before filing</li>
              <li>• Provide detailed description of the incident</li>
              <li>• Include date, time, and location if possible</li>
            </ul>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-medium text-green-900 mb-2">✅ What Happens Next</h3>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• Your complaint will be reviewed within 24 hours</li>
              <li>• Admin will investigate the claim</li>
              <li>• Reseller will be notified and given chance to respond</li>
              <li>• You{"'"}ll receive updates on complaint status</li>
            </ul>
          </div>
            
          <div className="bg-amber-50 p-4 rounded-lg">
            <h3 className="font-medium text-amber-900 mb-2">⚠️ Important Notes</h3>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>• False complaints may result in account restrictions</li>
              <li>• Provide accurate information only</li>
              <li>• Price variations due to quality differences are allowed</li>
              <li>• Emergency pricing during shortages may be temporarily higher</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
