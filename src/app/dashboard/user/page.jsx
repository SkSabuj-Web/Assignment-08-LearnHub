"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, Store } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import MetricCard from "@/components/dashboard/MetricCard";
import { Card, Skeleton, StatusBadge } from "@/components/ui/Primitives";

function BuyerOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get("/dashboard/overview").then(setData).catch(() => setData({})); }, []);

  return (
    <DashboardShell title="My Dashboard" subtitle="Your orders, saved items, and reviews on Bechedaw.com.">
      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Total Orders" value={data.orders?.totalOrders ?? 0} subtext={`${data.orders?.deliveredOrders ?? 0} delivered`} icon={ShoppingBag} />
            <MetricCard label="Total Spent" value={formatPrice(data.orders?.totalSpent ?? 0)} icon={Heart} accent="violet" />
            <MetricCard label="Saved Items" value={data.wishlistCount ?? 0} icon={Heart} accent="rose" />
            <MetricCard label="Reviews Written" value={(data.recentReviews || []).length} icon={Star} accent="amber" />
          </div>

          <Card className="mt-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Want to sell on Bechedaw.com?</h2>
                <p className="mt-1 text-sm text-slate-600">Apply to become a verified seller and list your pre-loved items.</p>
              </div>
              <Link href="/dashboard/user/seller-application" className="btn-primary"><Store size={16} /> Become a Seller</Link>
            </div>
          </Card>

          <Card className="mt-6 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-900">Recent Orders</h2>
              <Link href="/dashboard/user/orders" className="text-xs font-semibold text-brand-700">View all →</Link>
            </div>
            {(data.recentOrders || []).length ? (
              <div className="divide-y divide-slate-100">
                {data.recentOrders.map((o) => (
                  <Link key={o._id} href={`/dashboard/user/orders/${o._id}`} className="flex flex-wrap items-center gap-4 px-5 py-3.5 text-sm transition hover:bg-slate-50">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                      {o.listing?.images?.[0] && <img src={o.listing.images[0]} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{o.listingSnapshot?.title || o.listing?.title}</p>
                      <p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="font-bold text-brand-700">{formatPrice(o.amount)}</span>
                    <StatusBadge status={o.paymentStatus} />
                  </Link>
                ))}
              </div>
            ) : <p className="px-5 py-8 text-center text-sm text-slate-500">No orders yet. <Link href="/listings" className="font-semibold text-brand-700 underline">Explore listings</Link></p>}
          </Card>
        </>
      )}
    </DashboardShell>
  );
}

export default function BuyerDashboardPage() {
  return <AuthGuard roles={["user"]}><BuyerOverview /></AuthGuard>;
}
