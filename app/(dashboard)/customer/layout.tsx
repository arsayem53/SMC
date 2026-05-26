import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/utils";
import { DashboardLayout } from "@/components/ui/DashboardLayout";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  if (user.role !== "customer") redirect("/");
  
  const navigation = [
    { name: "Dashboard", href: "/customer" },
    { name: "Purchase", href: "/customer/purchase" },
    { name: "My Purchases", href: "/customer/purchases" },
    { name: "Complaints", href: "/customer/complaints" },
  ];
  
  return (
    <DashboardLayout user={user} navigation={navigation}>
      {children}
    </DashboardLayout>
  );
} 