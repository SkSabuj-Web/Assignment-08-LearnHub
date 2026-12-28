"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState, StatusBadge } from "@/components/ui/Primitives";

function Transactions() {
  const [items, setItems] = useState(null);
  useEffect(() => { api.get("/admin/transactions?limit=50").then((d) => setItems(d.transactions || [])).catch(() => setItems([])); }, []);

  return (
    <DashboardShell title="Transactions" subtitle="Server-verified Stripe payment records.">
      {items === null ? <p className="text-sm text-slate-500">Loading transactions...</p> : items.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Transaction ID</th></tr></thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 text-xs text-slate-500">{new Date(p.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold">{p.orderId}</td>
                  <td className="px-4 py-3">{p.buyer?.name || p.buyer?.email || p.seller?.name || "—"}</td>
                  <td className="px-4 py-3 font-bold">{formatPrice(p.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.transactionId || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No transactions yet" description="Verified Stripe payments will appear here." />}
    </DashboardShell>
  );
}

export default function AdminTransactionsPage() {
  return <AuthGuard roles={["admin"]}><Transactions /></AuthGuard>;
}
