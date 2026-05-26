"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { useGetPublicPricesQuery } from "@/lib/api";
import Link from "next/link";

type PublicPrice = { allocation_id: number; reseller_name: string; crop_type: string; max_selling_price: number; status: string; complaints_30d: number };

export default function PublicPrices() {
  const { data: pricesData = [], isLoading, error } = useGetPublicPricesQuery();
  
  // Type assertion since the API returns PublicPrice format
  const prices = pricesData as unknown as PublicPrice[];
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900">SMC Public Prices</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Reseller Allocations</h2>
          <p className="text-gray-600 mt-1">Current market prices and allocation status</p>
        </div>
        
        <Card>
          <CardHeader>Price Information</CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-red-600">Failed to load price information</p>
              </div>
            ) : (
              <Table>
                <THead>
                  <TR>
                    <TH>Allocation</TH>
                    <TH>Reseller</TH>
                    <TH>Crop</TH>
                    <TH>Max Price</TH>
                    <TH>Status</TH>
                    <TH>Complaints (30d)</TH>
                  </TR>
                </THead>
                <TBody>
                  {prices.map((p: PublicPrice) => (
                    <TR key={p.allocation_id}>
                      <TD>{p.allocation_id}</TD>
                      <TD>{p.reseller_name}</TD>
                      <TD>{p.crop_type}</TD>
                      <TD>${p.max_selling_price}</TD>
                      <TD>{p.status}</TD>
                      <TD>{p.complaints_30d}</TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 