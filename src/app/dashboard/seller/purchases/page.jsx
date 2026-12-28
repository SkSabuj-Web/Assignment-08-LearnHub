"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, EmptyState, Pagination, StatusBadge } from "@/components/ui/Primitives";

function SellerPurchases() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const load = useCallback(async () => setData(await api.get(`/seller/purchases?page=${page}&limit=10`)), [page]);
  useEffect(() => { void Promise.resolve().then(load).catch(() => setData({ orders: [] })); }, [load]);

  return (
    <DashboardShell title="My Purchases" subtitle="Items you have bought as a member of the community.">
      {data?.orders?.length ? (
        <div className="space-y-3">
          {data.orders.map((o) => (
            <Card key={o._id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">{o.listingSnapshot?.image && <img src={o.listingSnapshot.image} alt="" className="h-full w-full object-cover" />}</div>
              <div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{o.listingSnapshot?.title || o.listing?.title}</p><p className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleDateString()} · Seller: {o.seller?.name || "—"}</p></div>
              <span className="font-bold text-brand-700">{formatPrice(o.amount)}</span>
              <StatusBadge status={o.paymentStatus} />
              <StatusBadge status={o.status} />
            </Card>
          ))}
          <Pagination pagination={data.pagination} onPage={setPage} />
        </div>
      ) : data ? <EmptyState title="No purchases yet" /> : <p className="text-sm text-slate-500">Loading...</p>}
    </DashboardShell>
  );
}

export default function SellerPurchasesPage() {
  return <AuthGuard roles={["seller"]} approvedSeller><SellerPurchases /></AuthGuard>;
}
