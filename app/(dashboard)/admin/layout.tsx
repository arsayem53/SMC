import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/utils";
import { DashboardLayout } from "@/components/ui/DashboardLayout";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  if (user.role !== "admin") redirect("/");
  
  const navigation = [
    { name: "Dashboard", href: "/admin" },
    { name: "Demands", href: "/admin/demands" },
    { name: "Inventory", href: "/admin/inventory" },
    { name: "Submissions", href: "/admin/submissions" },
    { name: "Complaints", href: "/admin/complaints" },
    { name: "Allocations", href: "/admin/allocations" },
  ];
  
  return (
    <DashboardLayout user={user} navigation={navigation}>
      {children}
    </DashboardLayout>
  );
} 