"use client";

import { useEffect, useState } from "react";
import { DollarSign, FileCheck2, Package,  Users } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MetricCard from "@/components/dashboard/MetricCard";
import BarChart from "@/components/dashboard/BarChart";
import { Card, Skeleton, StatusBadge } from "@/components/ui/Primitives";

function AdminOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/dashboard/overview").then(setData).catch(() => setData({})); }, []);

  const monthly = data?.monthlyRevenue || [];
  return (
    <DashboardShell title="Admin Overview" subtitle="Marketplace health, revenue, and moderation at a glance.">
      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Total Users" value={data.users?.totalUsers ?? 0} subtext={`${data.users?.bannedUsers ?? 0} banned`} icon={Users} />
            <MetricCard label="Approved Sellers" value={data.users?.approvedSellers ?? 0} subtext={`${data.pendingSellerApplications ?? 0} pending applications`} icon={FileCheck2} accent="amber" />
            <MetricCard label="Listings" value={data.listings?.total ?? 0} subtext={`${data.listings?.byStatus?.approved ?? 0} approved`} icon={Package} accent="sky" />
            <MetricCard label="Total Revenue" value={formatPrice(data.orders?.totalRevenue ?? 0)} subtext={`${data.orders?.paidOrders ?? 0} paid orders`} icon={DollarSign} accent="violet" />
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <BarChart title="Monthly Revenue" data={monthly.map((m) => ({ label: m.month, value: m.revenue }))} valueKey="value" labelKey="label" />
            <BarChart title="Popular Categories" data={(data.popularCategories || []).map((c) => ({ label: c.name, value: c.count }))} valueKey="value" labelKey="label" color="bg-amber-500" />
          </div>
          <Card className="mt-6 overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-slate-900">Recent Orders</div>
            {(data.recentOrders || []).length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500 uppercase"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Buyer</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th></tr></thead>
                  <tbody>
                    {data.recentOrders.map((o) => (
                      <tr key={o._id} className="border-t border-slate-100">
                        <td className="px-5 py-3 font-semibold">{o.orderNumber || String(o._id).slice(-8)}</td>
                        <td className="px-5 py-3">{o.buyer?.name || "—"}</td>
                        <td className="px-5 py-3 font-semibold">{formatPrice(o.amount)}</td>
                        <td className="px-5 py-3"><StatusBadge status={o.paymentStatus} /></td>
                        <td className="px-5 py-3 text-xs text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="px-5 py-8 text-center text-sm text-slate-500">No orders yet.</p>}
          </Card>
        </>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return <AuthGuard roles={["admin"]}><AdminOverview /></AuthGuard>;
}
