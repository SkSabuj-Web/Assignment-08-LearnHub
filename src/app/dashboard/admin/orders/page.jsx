"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState, Pagination, Select, StatusBadge } from "@/components/ui/Primitives";

const STATUSES = {
  pending: ["cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  refunded: [],
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const load = useCallback(async () => {
    const d = await api.get(`/admin/orders?page=${page}&limit=15`);
    setOrders(d.orders || []);
    setPagination(d.pagination);
  }, [page]);

  useEffect(() => { void Promise.resolve().then(load).catch(() => {}); }, [load]);

  async function updateStatus(id, status) {
    await api.patch(`/orders/${id}/status`, { status });
    load();
  }

  return (
    <DashboardShell title="All Orders" subtitle="Track marketplace orders and update delivery status.">
      {orders.length ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Buyer / Seller</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Fulfillment</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><p className="font-semibold">{o.orderNumber || String(o._id).slice(-8)}</p><p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleDateString()}</p></td>
                  <td className="px-4 py-3 text-xs"><p>{o.buyer?.name || o.buyerId}</p><p className="text-slate-500">Seller: {o.seller?.name || o.sellerId}</p></td>
                  <td className="px-4 py-3 font-bold">{formatPrice(o.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="px-4 py-3">
                    <Select value={o.status} disabled={!(STATUSES[o.status] || []).length} onChange={(e) => updateStatus(o._id, e.target.value)} className="w-36 py-1.5 text-xs">
                      <option value={o.status}>{o.status}</option>
                      {(STATUSES[o.status] || []).map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No orders yet" />}
      <Pagination pagination={pagination} onPage={setPage} />
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return <AuthGuard roles={["admin"]}><AdminOrders /></AuthGuard>;
}
