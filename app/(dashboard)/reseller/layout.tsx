import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/utils";
import { DashboardLayout } from "@/components/ui/DashboardLayout";

export default async function ResellerLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  if (user.role !== "reseller") redirect("/");
  
  const navigation = [
    { name: "Dashboard", href: "/reseller" },
    { name: "Allocations", href: "/reseller/allocations" },
    { name: "Sales", href: "/reseller/sales" },
    { name: "Pricing", href: "/reseller/pricing" },
  ];
  
  return (
    <DashboardLayout user={user} navigation={navigation}>
      {children}
    </DashboardLayout>
  );
} 