"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Download, Loader2, Star } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, Pagination, StatusBadge, Textarea, useToast } from "@/components/ui/Primitives";

function OrderCard({ order, onRefresh, showReview = false }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewed, setReviewed] = useState(Boolean(order.hasReview || order.review));

  async function action(fn, success) {
    setBusy(true);
    try { await fn(); toast(success); onRefresh(); }
    catch (err) { toast(err.message, "error"); }
    finally { setBusy(false); }
  }

  async function submitReview(e) {
    e.preventDefault();
    await action(async () => {
      await api.post("/reviews", { orderId: order._id, rating, comment });
      setReviewed(true);
    }, "Review submitted");
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
          {order.listingSnapshot?.image && <img src={order.listingSnapshot.image} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/listings/${order.listingId}`} className="font-bold text-slate-900 hover:text-brand-700">{order.listingSnapshot?.title || order.listing?.title}</Link>
            <StatusBadge status={order.paymentStatus} />
            <StatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm font-extrabold text-brand-700">{formatPrice(order.amount)}</p>
          <p className="mt-1 text-xs text-slate-500">Order {String(order._id).slice(-8)} · {new Date(order.createdAt).toLocaleString()}</p>
          {order.shippingAddress && <p className="mt-2 text-xs text-slate-600">Ship to: {order.shippingAddress.street}, {order.shippingAddress.city} · {order.shippingAddress.phone}</p>}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <Link href={`/dashboard/user/orders/${order._id}`} className="btn-secondary">
          Order Details
        </Link>
        {order.paymentStatus !== "paid" && order.status === "pending" && (
          <Button disabled={busy} onClick={() => action(() => api.post(`/orders/${order._id}/retry-payment`).then((d) => { window.location.href = d.url; }), "Opening checkout...")}>
            {busy ? <><Loader2 size={15} className="animate-spin" /> Redirecting...</> : "Retry Payment"}
          </Button>
        )}
        {order.status === "shipped" && (
          <Button disabled={busy} onClick={() => action(() => api.patch(`/orders/${order._id}/status`, { status: "delivered" }), "Order marked delivered")}>Mark as Delivered</Button>
        )}
        {order.paymentStatus === "paid" && (
          <Button variant="secondary" disabled={busy} onClick={() => action(() => api.get(`/orders/${order._id}/receipt`).then((r) => {
            const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `bechedaw-receipt-${String(order._id).slice(-8)}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
          }), "Receipt downloaded")}>
            <Download size={15} /> Download Receipt
          </Button>
        )}
      </div>
      {showReview && order.status === "delivered" && order.paymentStatus === "paid" && !reviewed && (
        <form onSubmit={submitReview} className="mt-4 rounded-xl bg-slate-50 p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><Star size={16} className="text-amber-500" /> Leave a review</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs text-slate-600">Rating</span>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field-input w-24 py-1.5">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
            </select>
          </div>
          <Textarea placeholder="Share your experience..." value={comment} onChange={(e) => setComment(e.target.value)} className="mt-3 min-h-20" />
          <Button type="submit" disabled={busy} className="mt-3">Submit Review</Button>
        </form>
      )}
    </Card>
  );
}

function MyOrders() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const load = useCallback(async () => setData(await api.get(`/orders/mine?page=${page}&limit=10`)), [page]);
  useEffect(() => { void Promise.resolve().then(load).catch(() => setData({ orders: [] })); }, [load]);

  return (
    <DashboardShell title="My Orders" subtitle="Track payments, fulfillment, receipts, and reviews.">
      {data?.orders?.length ? (
        <div className="space-y-4">
          {data.orders.map((o) => <OrderCard key={o._id} order={o} onRefresh={load} showReview />)}
          <Pagination pagination={data.pagination} onPage={setPage} />
        </div>
      ) : data ? <EmptyState title="No orders yet" description="Browse approved listings to make your first purchase." action={<Link href="/listings" className="btn-primary">Browse Listings</Link>} /> : <p className="text-sm text-slate-500">Loading orders...</p>}
    </DashboardShell>
  );
}

export default function UserOrdersPage() {
  return <AuthGuard roles={["user", "seller"]}><MyOrders /></AuthGuard>;
}
