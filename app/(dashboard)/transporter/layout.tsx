import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/utils";
import { DashboardLayout } from "@/components/ui/DashboardLayout";

export default async function TransporterLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  if (user.role !== "transporter") redirect("/");
  
  const navigation = [
    { name: "Dashboard", href: "/transporter" },
    { name: "Active Tenders", href: "/transporter/tenders" },
    { name: "My Bids", href: "/transporter/bids" },
    { name: "Transport Jobs", href: "/transporter/jobs" },
    { name: "Fleet Management", href: "/transporter/fleet" },
  ];
  
  return (
    <DashboardLayout user={user} navigation={navigation}>
      {children}
    </DashboardLayout>
  );
} 