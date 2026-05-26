"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { useGetPublicPricesQuery } from "@/lib/api";

type PublicPrice = { 
  allocation_id: number; 
  reseller_name: string; 
  reseller_id?: number; 
  crop_type: string; 
  max_selling_price: number; 
  status: string; 
  complaints_30d: number 
};

export default function CustomerHome() {
  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Customer Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to SMC - Your trusted marketplace for quality crops</p>
      </div>
      
      <MarketOverview />
      <QuickActions />
      <RecentActivity />
    </div>
  );
}

function MarketOverview() {
  const { data: pricesData = [], isLoading, error } = useGetPublicPricesQuery();
  
  // Type assertion since the API returns PublicPrice format, not the base Price interface
  const prices = pricesData as unknown as PublicPrice[];

  if (isLoading) {
    return (
      <div className="grid md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-16 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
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
          <p className="text-red-600">Failed to load market data</p>
        </CardContent>
      </Card>
    );
  }

  const availableCrops = prices.filter(p => p.status === 'available').length;
  const avgPrice = prices.length > 0 ? prices.reduce((sum, p) => sum + Number(p.max_selling_price), 0) / prices.length : 0;
  const trustedResellers = prices.filter(p => p.complaints_30d === 0).length;

  return (
    <div className="grid md:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Available Crops</p>
              <p className="text-2xl font-bold text-green-600">{availableCrops}</p>
              <p className="text-xs text-gray-500">Ready to purchase</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Average Price</p>
              <p className="text-2xl font-bold text-blue-600">৳{avgPrice.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Per unit</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Trusted Resellers</p>
              <p className="text-2xl font-bold text-purple-600">{trustedResellers}</p>
              <p className="text-xs text-gray-500">Zero complaints</p>
            </div>
            <div className="text-3xl">⭐</div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600">Total Resellers</p>
              <p className="text-2xl font-bold text-indigo-600">{prices.length}</p>
              <p className="text-xs text-gray-500">In network</p>
            </div>
            <div className="text-3xl">🏪</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function QuickActions() {
  const actions = [
    {
      title: "Browse & Purchase",
      description: "View available crops and make purchases",
      href: "/customer/purchase",
      icon: "🛒",
      color: "bg-green-50 border-green-200 hover:bg-green-100"
    },
    {
      title: "My Purchases",
      description: "Track and manage your order history",
      href: "/customer/purchases",
      icon: "📦",
      color: "bg-blue-50 border-blue-200 hover:bg-blue-100"
    },
    {
      title: "File Complaint",
      description: "Report pricing violations",
      href: "/customer/complaints",
      icon: "⚠️",
      color: "bg-red-50 border-red-200 hover:bg-red-100"
    },
    {
      title: "Price Transparency",
      description: "View public pricing information",
      href: "/prices",
      icon: "📊",
      color: "bg-purple-50 border-purple-200 hover:bg-purple-100"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <p className="text-gray-600">Access key customer functions</p>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {actions.map((action, idx) => (
            <Link
              key={idx}
              href={action.href}
              className={`block p-6 rounded-lg border-2 transition-colors ${action.color}`}
            >
              <div className="text-center">
                <div className="text-4xl mb-3">{action.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-sm text-gray-600">{action.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivity() {
  const { data: pricesData = [], isLoading, error } = useGetPublicPricesQuery();
  
  // Type assertion since the API returns PublicPrice format
  const prices = pricesData as unknown as PublicPrice[];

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
  
  // Show recently available crops
  const recentlyAvailable = prices.filter(p => p.status === 'available').slice(0, 5);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Recently Available Crops</h2>
          <p className="text-sm text-gray-600">Fresh inventory from trusted resellers</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentlyAvailable.map((price) => {
              const trustScore = Math.max(0, 100 - (price.complaints_30d * 10));
              
              return (
                <div key={price.allocation_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{price.crop_type}</p>
                    <p className="text-sm text-gray-600">
                      By {price.reseller_name} • Trust: {trustScore}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">৳{Number(price.max_selling_price).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">max price</p>
                  </div>
                </div>
              );
            })}
            {recentlyAvailable.length === 0 && (
              <p className="text-gray-500 text-center py-4">No crops currently available</p>
            )}
          </div>
          <div className="mt-4">
            <Link 
              href="/customer/purchase" 
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all available crops →
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Market Insights</h2>
          <p className="text-sm text-gray-600">Tips for smart purchasing</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-800 mb-2">💡 Smart Shopping Tips</h3>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Check reseller trust scores before purchasing</li>
                <li>• Compare prices across multiple resellers</li>
                <li>• Report any pricing violations immediately</li>
              </ul>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-2">📊 Price Transparency</h3>
              <p className="text-sm text-blue-700">
                All prices are regulated and monitored. Maximum allowed prices are set 
                by the administration to ensure fair trading.
              </p>
            </div>
            
            <div className="bg-amber-50 p-4 rounded-lg">
              <h3 className="font-medium text-amber-800 mb-2">🛡️ Consumer Protection</h3>
              <p className="text-sm text-amber-700">
                Your rights are protected. File complaints for any pricing violations 
                and we{"'"}ll investigate promptly.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 