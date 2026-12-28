"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, Loader2, RefreshCw, XCircle } from "lucide-react";
import { api, ApiError, formatPrice } from "@/lib/api-client";
import { Button, Card, useToast } from "@/components/ui/Primitives";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderId = params.get("order_id");
  const cancelled = params.get("cancelled") === "true";
  const toast = useToast();

  const [state, setState] = useState(cancelled ? "cancelled" : "verifying");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");
  const [retryingCheckout, setRetryingCheckout] = useState(false);
  const attempts = useRef(0);
  const done = useRef(false);
  const verifyRef = useRef(null);

  const verify = useCallback(async (manual = false) => {
    if (cancelled) {
      setState("cancelled");
      setMessage("Checkout was cancelled before payment completed.");
      return;
    }
    if (!sessionId || !orderId) {
      setState("failed");
      setMessage("Missing payment session or order reference. Please check your orders page.");
      return;
    }
    if (done.current && !manual) return;
    if (manual) {
      setState("verifying");
      attempts.current = 0;
    }

    done.current = false;
    attempts.current += 1;
    try {
      const data = await api.post("/payments/verify", { sessionId, orderId });
      // Backend may return HTTP 200 with success:false for unpaid, open, expired, or failed sessions.
      // Never treat success:false as a paid order, and never clear the BetterAuth session.
      if (data && data.success === false) {
        setMessage(
          data.message ||
            "Payment is not confirmed yet. You can retry verification or start a new checkout."
        );
        if (data.status === "cancelled" || data.paymentStatus === "cancelled") {
          setState("cancelled");
        } else if (data.paymentStatus === "unpaid" || data.status === "open") {
          setState("pending");
        } else {
          setState("failed");
        }
        return;
      }

      setOrder(data.order || data);
      setState("success");
      done.current = true;
      toast(data.alreadyVerified ? "Payment already verified." : "Payment verified! Your order is confirmed.");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 0 || err.status >= 500) && attempts.current < 3) {
        setState("retrying");
        setTimeout(() => verifyRef.current?.(false), 1500 * attempts.current);
        return;
      }
      setMessage(err.message || "We could not verify your payment right now.");
      setState("failed");
    }
  }, [sessionId, orderId, cancelled, toast]);

  useEffect(() => {
    verifyRef.current = verify;
    void Promise.resolve().then(() => verify(false));
  }, [verify]);

  async function handleRetryPayment() {
    if (!orderId) return;
    setRetryingCheckout(true);
    try {
      const data = await api.post(`/orders/${orderId}/retry-payment`);
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      toast("Unable to start checkout session", "error");
    } catch (err) {
      toast(err.message || "Could not retry payment", "error");
    } finally {
      setRetryingCheckout(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <Card className="p-8 text-center">
        {state === "verifying" || state === "retrying" ? (
          <>
            <Loader2 size={44} className="mx-auto animate-spin text-brand-700" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Verifying your payment...</h1>
            <p className="mt-2 text-sm text-slate-600">
              Our backend is confirming your Stripe Checkout session with the database price.
            </p>
            {state === "retrying" && (
              <p className="mt-3 text-xs text-amber-700">
                Connection issue — retrying automatically. Your login stays active.
              </p>
            )}
          </>
        ) : state === "success" ? (
          <>
            <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment successful</h1>
            <p className="mt-2 text-sm text-slate-600">
              Thank you! Your order has been confirmed and the seller has been notified.
            </p>
            {order && (
              <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-sm">
                <p className="flex justify-between">
                  <span className="text-slate-500">Order</span>
                  <span className="font-semibold">{order.orderNumber || String(order._id).slice(-8)}</span>
                </p>
                {order.amount !== undefined && (
                  <p className="flex justify-between">
                    <span className="text-slate-500">Amount</span>
                    <span className="font-semibold">{formatPrice(order.amount, order.currency)}</span>
                  </p>
                )}
                <p className="flex justify-between">
                  <span className="text-slate-500">Payment Status</span>
                  <span className="font-semibold capitalize text-emerald-700">{order.paymentStatus}</span>
                </p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {order?._id ? (
                <Link href={`/dashboard/user/orders/${order._id}`} className="btn-primary">
                  View Order Details
                </Link>
              ) : (
                <Link href="/dashboard/user/orders" className="btn-primary">
                  View My Orders
                </Link>
              )}
              <Link href="/listings" className="btn-secondary">
                Continue Browsing
              </Link>
            </div>
          </>
        ) : state === "pending" ? (
          <>
            <Clock size={48} className="mx-auto text-amber-500" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment pending</h1>
            <p className="mt-2 text-sm text-slate-600">{message} Your account session is still active.</p>
            {orderId && <p className="mt-3 text-xs text-slate-500">Order ID: {orderId}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={() => verify(true)}>
                <RefreshCw size={15} /> Check Again
              </Button>
              {orderId && (
                <Button variant="secondary" disabled={retryingCheckout} onClick={handleRetryPayment}>
                  {retryingCheckout ? "Redirecting..." : "Retry Payment"}
                </Button>
              )}
              <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className="btn-secondary">
                View Order
              </Link>
            </div>
          </>
        ) : state === "cancelled" ? (
          <>
            <AlertCircle size={48} className="mx-auto text-amber-500" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment cancelled</h1>
            <p className="mt-2 text-sm text-slate-600">
              {message || "No charge was completed. Your login session remains active."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {orderId && (
                <Button disabled={retryingCheckout} onClick={handleRetryPayment}>
                  {retryingCheckout ? "Redirecting..." : "Retry Payment"}
                </Button>
              )}
              <Link href="/dashboard/user/orders" className="btn-secondary">
                My Orders
              </Link>
            </div>
          </>
        ) : (
          <>
            <XCircle size={48} className="mx-auto text-rose-500" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment failed</h1>
            <p className="mt-2 text-sm text-slate-600">{message} Your account session is still active.</p>
            {orderId && <p className="mt-3 text-xs text-slate-500">Order ID: {orderId}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {orderId && (
                <Button disabled={retryingCheckout} onClick={handleRetryPayment}>
                  {retryingCheckout ? "Redirecting..." : "Retry Payment"}
                </Button>
              )}
              {sessionId && orderId && (
                <Button variant="secondary" onClick={() => verify(true)}>
                  <RefreshCw size={15} /> Retry Verification
                </Button>
              )}
              <Link href="/dashboard/user/orders" className="btn-secondary">
                My Orders
              </Link>
            </div>
          </>
        )}
      </Card>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-6 py-20">
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
