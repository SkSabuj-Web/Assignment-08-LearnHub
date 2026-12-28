"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DollarSign, Eye, Package, ShoppingBag, Truck } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MetricCard from "@/components/dashboard/MetricCard";
import BarChart from "@/components/dashboard/BarChart";
import { Card, Skeleton, StatusBadge } from "@/components/ui/Primitives";

function SellerOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/dashboard/overview").then(setData).catch(() => setData({})); }, []);

  return (
    <DashboardShell title="Seller Overview" subtitle="Your listings, sales, and payouts activity.">
      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Total Listings"
              value={data.listings?.totalListings ?? 0}
              subtext={`${data.listings?.activeListings ?? 0} active · ${data.listings?.pendingListings ?? 0} pending · ${data.listings?.soldListings ?? 0} sold`}
              icon={Package}
            />
            <MetricCard label="Total Views" value={data.listings?.totalViews ?? 0} icon={Eye} accent="sky" />
            <MetricCard label="Revenue" value={formatPrice(data.sales?.revenue ?? 0)} subtext={`${data.sales?.paidOrders ?? 0} paid orders`} icon={DollarSign} accent="violet" />
            <MetricCard label="Pending Shipments" value={data.pendingShipments ?? 0} icon={Truck} accent="amber" />
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <BarChart title="Monthly Sales" data={(data.monthlySalesTrends || []).map((m) => ({ label: m.month, value: m.sales }))} />
            <BarChart title="Monthly Orders" data={(data.monthlySalesTrends || []).map((m) => ({ label: m.month, value: m.orders }))} color="bg-sky-600" />
          </div>
          <Card className="mt-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900">Recent Orders</h2>
              <Link href="/dashboard/seller/sales" className="text-xs font-semibold text-brand-700">View all sales →</Link>
            </div>
            {(data.recentOrders || []).length ? (
              <div className="divide-y divide-slate-100">
                {data.recentOrders.map((o) => (
                  <div key={o._id} className="flex flex-wrap items-center gap-4 px-5 py-3.5 text-sm">
                    <ShoppingBag size={16} className="text-brand-700" />
                    <div className="min-w-0 flex-1"><p className="font-semibold">{o.listingSnapshot?.title || String(o._id).slice(-8)}</p><p className="text-xs text-slate-500">Buyer: {o.buyer?.name || "—"} · {new Date(o.createdAt).toLocaleDateString()}</p></div>
                    <span className="font-bold">{formatPrice(o.amount)}</span>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            ) : <p className="px-5 py-8 text-center text-sm text-slate-500">No sales yet. <Link href="/dashboard/seller/listings" className="font-semibold text-brand-700 underline">Create your first listing</Link></p>}
          </Card>
        </>
      )}
    </DashboardShell>
  );
}

export default function SellerDashboardPage() {
  return <AuthGuard roles={["seller"]} approvedSeller><SellerOverview /></AuthGuard>;
}
