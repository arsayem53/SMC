"use client"

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  DashboardIcon, 
  DemandsIcon, 
  InventoryIcon, 
  ComplaintsIcon, 
  AnalyticsIcon, 
  AllocationsIcon,
  PurchaseIcon,
  SubmitIcon,
  TendersIcon,
  BidsIcon,
  SalesIcon
} from "./Icons";

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: {
    username: string;
    role: string;
  };
  navigation: Array<{
    name: string;
    href: string;
    icon?: React.ReactNode;
  }>;
}

export function DashboardLayout({ children, user, navigation }: DashboardLayoutProps) {
  const pathname = usePathname();

  // Function to get icon based on navigation name
  const getIcon = (name: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      "Dashboard": <DashboardIcon />,
      "Demands": <DemandsIcon />,
      "Inventory": <InventoryIcon />,
      "Complaints": <ComplaintsIcon />,
      "Analytics": <AnalyticsIcon />,
      "Allocations": <AllocationsIcon />,
      "Purchase": <PurchaseIcon />,
      "Submit Crop": <SubmitIcon />,
      "Tenders": <TendersIcon />,
      "Bids": <BidsIcon />,
      "Sales": <SalesIcon />,
    };
    return iconMap[name] || null;
  };

  // Generate breadcrumbs from pathname
  const generateBreadcrumbs = () => {
    const segments = pathname.split('/').filter(Boolean);
    const breadcrumbs = [{ name: 'Home', href: '/' }];
    
    let currentPath = '';
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      const name = segment.charAt(0).toUpperCase() + segment.slice(1);
      breadcrumbs.push({ name, href: currentPath });
    });
    
    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  SMC Platform
                </h1>
              </div>
              
              {/* Breadcrumbs */}
              <nav className="ml-8 hidden md:flex items-center space-x-2 text-sm">
                {breadcrumbs.map((item, index) => (
                  <React.Fragment key={item.href}>
                    {index > 0 && <span className="text-gray-400">/</span>}
                    <Link
                      href={item.href}
                      className={`px-2 py-1 rounded-md transition-colors ${
                        index === breadcrumbs.length - 1
                          ? 'text-gray-900 font-medium'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {item.name}
                    </Link>
                  </React.Fragment>
                ))}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-700">
                <span className="font-medium">{user.username}</span>
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin' 
                    ? 'bg-purple-100 text-purple-800'
                    : user.role === 'farmer'
                    ? 'bg-green-100 text-green-800'
                    : user.role === 'reseller'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {user.role}
                </span>
              </div>
              <Link
                href="/"
                className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
              >
                Logout
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-lg border-r border-gray-200 min-h-screen">
          <div className="p-4">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Panel
              </h2>
              <p className="text-sm text-gray-500">Manage your operations</p>
            </div>
            
            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href;
                const icon = getIcon(item.name);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {icon && (
                      <span className={`mr-3 transition-colors ${
                        isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
                      }`}>
                        {icon}
                      </span>
                    )}
                    <span className="truncate">{item.name}</span>
                    {isActive && (
                      <span className="ml-auto">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="absolute bottom-0 w-64 p-4 border-t border-gray-200">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-lg">
              <p className="text-xs font-medium text-gray-700">SMC Platform</p>
              <p className="text-xs text-gray-500">Version 1.0.0</p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
} 