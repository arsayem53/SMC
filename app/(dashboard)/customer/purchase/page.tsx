"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetPublicPricesQuery } from "@/lib/api";
import PurchaseForm from "../parts/PurchaseForm";

type PublicPrice = { 
  allocation_id: number; 
  reseller_name: string; 
  reseller_id?: number; 
  crop_type: string; 
  max_selling_price: number; 
  status: string; 
  complaints_30d: number 
};

export default function PurchasePage() {
  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Purchase Crops</h1>
        <p className="text-gray-600 mt-1">View available crops and make purchases from verified resellers</p>
      </div>

      <div className="grid gap-6">
        <AvailablePrices />
        <PurchaseSection />
      </div>
    </div>
  );
}

function AvailablePrices() {
  const { data: pricesData = [], isLoading, error } = useGetPublicPricesQuery();
  
  // Type assertion since API returns PublicPrice format
  const prices = pricesData as unknown as PublicPrice[];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Available Crops & Prices</h2>
          <p className="text-sm text-gray-600">Transparent pricing from verified resellers</p>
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
          <p className="text-red-600">Failed to load available prices</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Available Crops & Prices</h2>
        <p className="text-sm text-gray-600">Transparent pricing from verified resellers</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <THead>
              <TR>
                <TH>Allocation ID</TH>
                <TH>Reseller</TH>
                <TH>Crop Type</TH>
                <TH>Max Price (৳)</TH>
                <TH>Status</TH>
                <TH>Recent Complaints</TH>
                <TH>Trust Score</TH>
              </TR>
            </THead>
            <TBody>
              {prices.map((price) => {
                const trustScore = Math.max(0, 100 - (price.complaints_30d * 10));
                let trustColor = 'bg-green-100 text-green-800';
                if (trustScore < 70) trustColor = 'bg-red-100 text-red-800';
                else if (trustScore < 85) trustColor = 'bg-yellow-100 text-yellow-800';

                return (
                  <TR key={price.allocation_id}>
                    <TD>
                      <span className="font-mono text-sm">{price.allocation_id}</span>
                    </TD>
                    <TD>
                      <span className="font-medium">{price.reseller_name}</span>
                    </TD>
                    <TD>
                      <span className="font-medium">{price.crop_type}</span>
                    </TD>
                    <TD>
                      <span className="font-semibold text-green-600">
                        ৳{(Number(price.max_selling_price) || 0).toFixed(2)}
                      </span>
                    </TD>
                    <TD>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        price.status === 'available'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {price.status}
                      </span>
                    </TD>
                    <TD>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        price.complaints_30d > 0 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {price.complaints_30d} complaints
                      </span>
                    </TD>
                    <TD>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${trustColor}`}>
                        {trustScore}%
                      </span>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
          {prices.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No crops available for purchase at the moment.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function PurchaseSection() {
  const { data: pricesData = [] } = useGetPublicPricesQuery();
  
  // Type assertion since API returns PublicPrice format
  const prices = pricesData as unknown as PublicPrice[];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold">Make a Purchase</h2>
        <p className="text-sm text-gray-600">Select a reseller and specify your purchase requirements</p>
      </CardHeader>
      <CardContent>
        <PurchaseForm allocations={prices} />
      </CardContent>
    </Card>
  );
}
