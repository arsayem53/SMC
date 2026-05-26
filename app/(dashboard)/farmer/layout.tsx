import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/utils";
import { DashboardLayout } from "@/components/ui/DashboardLayout";

export default async function FarmerLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user) redirect("/");
  if (user.role !== "farmer") redirect("/");
  
  const navigation = [
    { name: "Dashboard", href: "/farmer" },
    { name: "Market Demands", href: "/farmer/demands" },
    { name: "Submit Crop", href: "/farmer/submit" },
    { name: "My Submissions", href: "/farmer/submissions" },
  ];
  
  return (
    <DashboardLayout user={user} navigation={navigation}>
      {children}
    </DashboardLayout>
  );
} 