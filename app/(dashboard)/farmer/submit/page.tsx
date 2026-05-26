import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { serverFetch } from "@/lib/utils";
import SubmissionForm from "../parts/SubmissionForm";

type Demand = { 
  id: number; 
  crop_type: string; 
  quantity_required: number; 
  region: string | null; 
  deadline: string;
  status: string;
};

export default async function SubmitPage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Submit Crop Offer</h1>
        <p className="text-gray-600 mt-1">Offer your crops to fulfill market demands</p>
      </div>

      <div className="grid gap-6">
        <SubmissionFormCard />
        <SubmissionGuidelines />
        <RelatedDemands />
      </div>
    </div>
  );
}

async function SubmissionFormCard() {
  const demandsRes = await serverFetch(`/api/demands?status=open`);
  const demands: Demand[] = demandsRes.ok ? await demandsRes.json() : [];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">New Crop Submission</h2>
        <p className="text-sm text-gray-600">Submit your crop details to participate in the market</p>
      </CardHeader>
      <CardContent>
        <SubmissionForm demands={demands} />
      </CardContent>
    </Card>
  );
}

function SubmissionGuidelines() {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Submission Guidelines</h2>
        <p className="text-sm text-gray-600">Important information for successful submissions</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium mb-3 text-green-800">✅ Best Practices</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                Provide accurate expected yield estimates
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                Set realistic harvest dates with buffer time
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                Ensure crop quality meets market standards
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                Consider transportation logistics
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-2">•</span>
                Review current market demands before submitting
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-medium mb-3 text-red-800">⚠️ Important Notes</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="text-red-600 mr-2">•</span>
                Submissions are binding once approved
              </li>
              <li className="flex items-start">
                <span className="text-red-600 mr-2">•</span>
                Late deliveries may affect your rating
              </li>
              <li className="flex items-start">
                <span className="text-red-600 mr-2">•</span>
                Quality issues will be reported
              </li>
              <li className="flex items-start">
                <span className="text-red-600 mr-2">•</span>
                False information may lead to penalties
              </li>
              <li className="flex items-start">
                <span className="text-red-600 mr-2">•</span>
                Contact admin for submission modifications
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-800 mb-2">📋 Submission Process</h3>
          <div className="grid md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                <span className="text-blue-800 font-semibold">1</span>
              </div>
              <p className="font-medium text-blue-800">Submit</p>
              <p className="text-blue-600">Fill form & submit</p>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                <span className="text-yellow-800 font-semibold">2</span>
              </div>
              <p className="font-medium text-yellow-800">Review</p>
              <p className="text-yellow-600">Admin verification</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                <span className="text-green-800 font-semibold">3</span>
              </div>
              <p className="font-medium text-green-800">Approve</p>
              <p className="text-green-600">Ready for allocation</p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-8 h-8 flex items-center justify-center mx-auto mb-2">
                <span className="text-purple-800 font-semibold">4</span>
              </div>
              <p className="font-medium text-purple-800">Deliver</p>
              <p className="text-purple-600">Harvest & deliver</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

async function RelatedDemands() {
  const demandsRes = await serverFetch(`/api/demands?status=open`);
  const demands: Demand[] = demandsRes.ok ? await demandsRes.json() : [];

  // Show top 5 urgent demands
  const urgentDemands = demands
    .map(demand => {
      const deadline = new Date(demand.deadline);
      const now = new Date();
      const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return { ...demand, daysLeft };
    })
    .filter(demand => demand.daysLeft > 0)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Urgent Market Demands</h2>
        <p className="text-sm text-gray-600">High-priority demands that need immediate attention</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {urgentDemands.map((demand) => (
            <div key={demand.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-medium text-gray-900">{demand.crop_type}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    demand.daysLeft <= 3
                      ? 'bg-red-100 text-red-800'
                      : demand.daysLeft <= 7
                      ? 'bg-orange-100 text-orange-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {demand.daysLeft} days left
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {demand.quantity_required.toLocaleString()} units needed
                  {demand.region && ` • ${demand.region}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">
                  Due: {new Date(demand.deadline).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-500">ID: #{demand.id}</p>
              </div>
            </div>
          ))}
          {urgentDemands.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No urgent demands at the moment.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
