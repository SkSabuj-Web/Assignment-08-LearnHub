"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { Button, Card, useToast } from "@/components/ui/Primitives";

function PaymentSuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const orderId = params.get("order_id");
  const toast = useToast();
  const [state, setState] = useState("verifying");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");
  const attempts = useRef(0);
  const done = useRef(false);
  const verifyRef = useRef(null);

  const verify = useCallback(async (manual = false) => {
    if (!sessionId || !orderId || (done.current && !manual)) return;
    done.current = false;
    attempts.current += 1;
    try {
      const data = await api.post("/payments/verify", { sessionId, orderId });
      // HTTP 200 with success:false means Stripe has not confirmed payment yet.
      // Never treat this as a verified order, and never clear the BetterAuth session.
      if (data && data.success === false) {
        setMessage(data.message || "Payment is not confirmed yet. You can retry verification or retry checkout from your orders.");
        setState("failed");
        return;
      }
      setOrder(data.order || data);
      setState("success");
      done.current = true;
      toast("Payment verified! Your order is confirmed.");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 0 || err.status >= 500) && attempts.current < 3) {
        setState("retrying");
        setTimeout(() => verifyRef.current?.(false), 1500 * attempts.current);
        return;
      }
      setMessage(err.message || "We could not verify your payment right now.");
      setState("failed");
    }
  }, [sessionId, orderId, toast]);

  useEffect(() => {
    verifyRef.current = verify;
    void Promise.resolve().then(() => verify(false));
  }, [verify]);

  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <Card className="p-8 text-center">
        {state === "verifying" || state === "retrying" ? (
          <>
            <Loader2 size={44} className="mx-auto animate-spin text-brand-700" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Verifying your payment...</h1>
            <p className="mt-2 text-sm text-slate-600">Our backend is confirming your Stripe Checkout session with the database price.</p>
            {state === "retrying" && <p className="mt-3 text-xs text-amber-700">Connection issue — retrying automatically. Your login stays active.</p>}
          </>
        ) : state === "success" ? (
          <>
            <CheckCircle2 size={48} className="mx-auto text-emerald-600" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment confirmed</h1>
            <p className="mt-2 text-sm text-slate-600">Thank you! Your order has been recorded and the seller has been notified.</p>
            {order && (
              <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left text-sm">
                <p className="flex justify-between"><span className="text-slate-500">Order</span><span className="font-semibold">{order.orderNumber || order._id}</span></p>
                <p className="mt-2 flex justify-between"><span className="text-slate-500">Status</span><span className="font-semibold capitalize">{order.paymentStatus}</span></p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/user/orders" className="btn-primary">View My Orders</Link>
              <Link href="/listings" className="btn-secondary">Continue Browsing</Link>
            </div>
          </>
        ) : (
          <>
            <XCircle size={48} className="mx-auto text-rose-500" />
            <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment verification pending</h1>
            <p className="mt-2 text-sm text-slate-600">{message} Your account session is still active.</p>
            {orderId && <p className="mt-3 text-xs text-slate-500">Order ID: {orderId}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/user/orders" className="btn-primary">Check Order Status</Link>
              <Button variant="secondary" onClick={() => verify(true)}>Retry Verification</Button>
            </div>
          </>
        )}
      </Card>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="mx-auto max-w-xl px-6 py-20"><div className="h-64 animate-pulse rounded-2xl bg-slate-200" /></div>}><PaymentSuccessContent /></Suspense>;
}
