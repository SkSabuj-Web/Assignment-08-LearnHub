"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, CreditCard, Download, Loader2, MapPin, RefreshCw, Star, Store } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, RatingStars, Skeleton, StatusBadge, Textarea, useToast } from "@/components/ui/Primitives";

function OrderDetailsContent() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get(`/orders/${id}`);
      setOrder(data);
    } catch (err) {
      setError(err.message || "Unable to load order details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void Promise.resolve().then(load);
  }, [load]);

  async function runAction(fn, successMsg) {
    setBusy(true);
    try {
      await fn();
      if (successMsg) toast(successMsg);
      await load();
    } catch (err) {
      toast(err.message || "Action failed", "error");
    } finally {
      setBusy(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    await runAction(async () => {
      await api.post("/reviews", { orderId: order._id, rating, comment });
    }, "Review submitted! Thank you for your feedback.");
  }

  async function downloadReceipt() {
    await runAction(async () => {
      const r = await api.get(`/orders/${order._id}/receipt`);
      const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `bechedaw-receipt-${String(order._id).slice(-8)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    }, "Receipt downloaded");
  }

  return (
    <DashboardShell title="Order Details" subtitle="Inspect payment, shipping, receipt, and review status for your order.">
      <div className="mb-4">
        <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-36" />
          <Skeleton className="h-48" />
        </div>
      ) : error || !order ? (
        <EmptyState
          title="Order not found"
          description={error || "We could not find this order or you do not have access to view it."}
          action={<Link href="/dashboard/user/orders" className="btn-primary">Return to Orders</Link>}
        />
      ) : (
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Order #{String(order._id).slice(-8)}</p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900">{order.listingSnapshot?.title || order.listing?.title}</h2>
                <p className="mt-1 text-xs text-slate-500">Placed on {new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.paymentStatus} />
                <StatusBadge status={order.status} />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5">
              <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {(order.listingSnapshot?.image || order.listing?.images?.[0]) && (
                  <img src={order.listingSnapshot?.image || order.listing?.images?.[0]} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1 text-sm">
                <p className="text-xl font-extrabold text-brand-700">{formatPrice(order.amount, order.currency)}</p>
                <p className="text-slate-600">
                  Condition: <span className="font-medium capitalize">{order.listingSnapshot?.condition || order.listing?.condition || "—"}</span>
                </p>
                <Link href={`/listings/${order.listingId}`} className="inline-block text-xs font-semibold text-brand-700 hover:underline">
                  View original listing →
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
              {order.paymentStatus !== "paid" && order.status === "pending" && (
                <>
                  <Button
                    disabled={busy}
                    onClick={() =>
                      runAction(async () => {
                        const d = await api.post(`/orders/${order._id}/retry-payment`);
                        if (d.url) window.location.href = d.url;
                      }, "Redirecting to Stripe Checkout...")
                    }
                  >
                    {busy ? <><Loader2 size={15} className="animate-spin" /> Redirecting...</> : "Retry Payment"}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={() =>
                      runAction(async () => {
                        const res = await api.get(`/payments/status/${order._id}`);
                        if (res.paymentStatus === "paid") toast("Payment confirmed!");
                        else toast(res.message || `Current payment status: ${res.paymentStatus}`, "info");
                      })
                    }
                  >
                    <RefreshCw size={15} /> Refresh Payment Status
                  </Button>
                </>
              )}
              {order.status === "shipped" && order.paymentStatus === "paid" && (
                <Button
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      () => api.patch(`/orders/${order._id}/status`, { status: "delivered" }),
                      "Order marked as delivered!"
                    )
                  }
                >
                  <CheckCircle2 size={15} /> Mark as Delivered
                </Button>
              )}
              {order.paymentStatus === "paid" && (
                <Button variant="secondary" disabled={busy} onClick={downloadReceipt}>
                  <Download size={15} /> Download Receipt
                </Button>
              )}
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MapPin size={16} className="text-brand-700" /> Shipping Address
              </h3>
              {order.shippingAddress ? (
                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  <p>{order.shippingAddress.street}</p>
                  <p>{order.shippingAddress.city}{order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ""} {order.shippingAddress.postalCode || ""}</p>
                  <p className="font-medium text-slate-800">Phone: {order.shippingAddress.phone}</p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-500">No shipping address recorded.</p>
              )}
            </Card>

            <Card className="p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Store size={16} className="text-brand-700" /> Seller & Payment
              </h3>
              <div className="mt-3 space-y-1.5 text-sm text-slate-600">
                <p>Seller: <span className="font-semibold text-slate-900">{order.seller?.businessName || order.seller?.name || "—"}</span></p>
                {order.seller?.phone && <p>Seller Phone: {order.seller.phone}</p>}
                {order.seller?.address && <p>Seller Location: {order.seller.address}</p>}
                <p className="flex items-center gap-1.5 pt-2 text-xs text-slate-500">
                  <CreditCard size={14} /> Method: Stripe Checkout
                  {order.payment?.transactionId ? ` · Tx: ${order.payment.transactionId}` : ""}
                </p>
                {order.payment?.paidAt && (
                  <p className="text-xs text-emerald-700">Paid on {new Date(order.payment.paidAt).toLocaleString()}</p>
                )}
              </div>
            </Card>
          </div>

          {order.hasReview && order.review ? (
            <Card className="p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Star size={16} className="text-amber-500" /> Your Review
                </h3>
                <RatingStars rating={order.review.rating} />
              </div>
              <p className="mt-3 text-sm text-slate-700">{order.review.comment || "No written comment."}</p>
              <p className="mt-2 text-xs text-slate-400">Submitted on {new Date(order.review.createdAt).toLocaleDateString()}</p>
            </Card>
          ) : order.status === "delivered" && order.paymentStatus === "paid" ? (
            <Card className="p-6">
              <form onSubmit={submitReview}>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Star size={18} className="text-amber-500" /> Leave a Review
                </h3>
                <p className="mt-1 text-xs text-slate-500">Each delivered order can be reviewed once.</p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-700">Rating</span>
                  <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field-input w-28 py-1.5">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>
                    ))}
                  </select>
                </div>
                <Textarea
                  label="Comment"
                  placeholder="Share your experience with this item and seller..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mt-4 min-h-24"
                />
                <Button type="submit" disabled={busy} className="mt-4">
                  {busy ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            </Card>
          ) : null}
        </div>
      )}
    </DashboardShell>
  );
}

export default function BuyerOrderDetailsPage() {
  return (
    <AuthGuard roles={["user", "seller"]}>
      <OrderDetailsContent />
    </AuthGuard>
  );
}
