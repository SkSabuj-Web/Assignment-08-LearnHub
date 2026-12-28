"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { api } from "@/lib/api-client";
import { Button, Card, useToast } from "@/components/ui/Primitives";

function PaymentCancelContent() {
  const params = useSearchParams();
  const orderId = params.get("order_id");
  const toast = useToast();
  const [retrying, setRetrying] = useState(false);

  async function retryPayment() {
    if (!orderId) return;
    setRetrying(true);
    try {
      const data = await api.post(`/orders/${orderId}/retry-payment`);
      if (data.url) window.location.href = data.url;
    } catch (err) {
      toast(err.message, "error");
      setRetrying(false);
    }
  }

  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <Card className="p-8 text-center">
        <XCircle size={46} className="mx-auto text-amber-500" />
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Checkout cancelled</h1>
        <p className="mt-2 text-sm text-slate-600">
          No payment was taken, and you are still logged in. You can retry checkout from your order page whenever you are ready.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {orderId && (
            <Button disabled={retrying} onClick={retryPayment}>
              {retrying ? <><Loader2 size={16} className="animate-spin" /> Redirecting...</> : "Retry Payment"}
            </Button>
          )}
          <Link href="/dashboard/user/orders" className="btn-secondary">My Orders</Link>
          <Link href="/listings" className="btn-secondary">Browse Listings</Link>
        </div>
      </Card>
    </main>
  );
}

export default function PaymentCancelPage() {
  return <Suspense fallback={<div className="mx-auto max-w-xl px-6 py-20"><div className="h-64 animate-pulse rounded-2xl bg-slate-200" /></div>}><PaymentCancelContent /></Suspense>;
}
