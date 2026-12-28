"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Trash2, XCircle } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, Pagination, StatusBadge, useToast } from "@/components/ui/Primitives";

function AdminListings() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const data = await api.get(`/admin/listings?status=${status}&page=${page}&limit=12`);
    setItems(data.listings || []);
    setPagination(data.pagination);
  }, [status, page]);

  useEffect(() => { void Promise.resolve().then(load).catch((e) => toast(e.message, "error")); }, [load, toast]);

  async function moderate(id, action) {
    setBusy(id);
    try {
      await api.patch(`/admin/listings/${id}`, { status: action });
      toast(`Listing ${action}`);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(""); }
  }

  return (
    <DashboardShell title="Manage Listings" subtitle="Approve, reject, or remove listings submitted by sellers.">
      <div className="mb-5 flex flex-wrap gap-2">
        {["pending", "approved", "rejected", "sold", "all"].map((s) => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${status === s ? "bg-brand-700 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{s}</button>
        ))}
      </div>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((l) => (
            <Card key={l._id} className="flex flex-col overflow-hidden">
              <div className="h-36 bg-slate-100">{l.images?.[0] && <img src={l.images[0]} alt="" className="h-full w-full object-cover" />}</div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2"><h3 className="line-clamp-2 text-sm font-bold text-slate-900">{l.title}</h3><StatusBadge status={l.status} /></div>
                <p className="mt-1 text-sm font-extrabold text-brand-700">{formatPrice(l.price)}</p>
                <p className="mt-1 text-xs text-slate-500">{l.seller?.name || "Seller"} · {l.categoryName} · {l.location}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <a href={`/listings/${l._id}`} target="_blank" rel="noreferrer" className="btn-secondary px-3 py-1.5 text-xs"><ExternalLink size={13} /> View</a>
                  {l.status !== "approved" && <Button variant="primary" className="px-3 py-1.5 text-xs" disabled={busy === l._id} onClick={() => moderate(l._id, "approved")}><CheckCircle2 size={13} /> Approve</Button>}
                  {l.status !== "rejected" && <Button variant="secondary" className="px-3 py-1.5 text-xs" disabled={busy === l._id} onClick={() => moderate(l._id, "rejected")}><XCircle size={13} /> Reject</Button>}
                  <Button variant="danger" className="px-3 py-1.5 text-xs" disabled={busy === l._id} onClick={() => moderate(l._id, "removed")}><Trash2 size={13} /> Remove</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No listings in this view" />}
      <Pagination pagination={pagination} onPage={setPage} />
    </DashboardShell>
  );
}

export default function AdminListingsPage() {
  return <AuthGuard roles={["admin"]}><AdminListings /></AuthGuard>;
}
