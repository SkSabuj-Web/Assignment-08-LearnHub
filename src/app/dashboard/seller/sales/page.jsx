"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Truck } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, Pagination, StatusBadge, useToast } from "@/components/ui/Primitives";

function SellerSales() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");
  const load = useCallback(async () => setData(await api.get(`/seller/sales?page=${page}&limit=10`)), [page]);
  useEffect(() => { void Promise.resolve().then(load).catch(() => setData({ orders: [] })); }, [load]);

  async function ship(id) {
    setBusy(id);
    try { await api.patch(`/orders/${id}/status`, { status: "shipped" }); toast("Order marked as shipped"); load(); }
    catch (err) { toast(err.message, "error"); } finally { setBusy(""); }
  }

  return (
    <DashboardShell title="My Sales" subtitle="Orders placed for your listings.">
      {data?.orders?.length ? (
        <div className="space-y-4">
          {data.orders.map((o) => (
            <Card key={o._id} className="p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">{o.listingSnapshot?.image && <img src={o.listingSnapshot.image} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">{o.listingSnapshot?.title || o.listing?.title}</p>
                  <p className="text-xs text-slate-500">Buyer: {o.buyer?.name || "—"} · {new Date(o.createdAt).toLocaleString()}</p>
                  <p className="mt-1 text-xs text-slate-600">Ship to: {o.shippingAddress?.street}, {o.shippingAddress?.city} · {o.shippingAddress?.phone}</p>
                </div>
                <span className="font-extrabold text-brand-700">{formatPrice(o.amount)}</span>
                <div className="flex flex-col items-end gap-1"><StatusBadge status={o.paymentStatus} /><StatusBadge status={o.status} /></div>
              </div>
              {o.status === "confirmed" && o.paymentStatus === "paid" && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <Button disabled={busy === o._id} onClick={() => ship(o._id)}><Truck size={15} /> {busy === o._id ? "Updating..." : "Mark as Shipped"}</Button>
                </div>
              )}
            </Card>
          ))}
          <Pagination pagination={data.pagination} onPage={setPage} />
        </div>
      ) : data ? <EmptyState title="No sales yet" description="Approved listings and verified orders will appear here." /> : <div className="flex items-center gap-2 text-sm text-slate-500"><Loader2 size={15} className="animate-spin" /> Loading...</div>}
    </DashboardShell>
  );
}

export default function SellerSalesPage() {
  return <AuthGuard roles={["seller"]} approvedSeller><SellerSales /></AuthGuard>;
}
