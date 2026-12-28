"use client";

import { useCallback, useEffect, useState } from "react";
import { FileCheck2 } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, StatusBadge, Textarea, useToast } from "@/components/ui/Primitives";

function SellerApplications() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [note, setNote] = useState({});
  const [busy, setBusy] = useState("");
  const [filter, setFilter] = useState("pending");

  const load = useCallback(async () => {
    const data = await api.get(`/admin/seller-applications?status=${filter}&limit=50`);
    setItems(data.applications || []);
  }, [filter]);

  useEffect(() => { void Promise.resolve().then(load).catch((e) => toast(e.message, "error")); }, [load, toast]);

  async function review(id, status) {
    setBusy(id);
    try {
      await api.patch(`/admin/seller-applications/${id}`, { status, reviewNote: note[id] || "" });
      toast(`Application ${status}`);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(""); }
  }

  return (
    <DashboardShell title="Seller Applications" subtitle="Review business details and decide who can sell on Bechedaw.com.">
      <div className="mb-5 flex gap-2">
        {["pending", "approved", "rejected", "all"].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize ${filter === s ? "bg-brand-700 text-white" : "border border-slate-200 bg-white text-slate-600"}`}>{s}</button>
        ))}
      </div>
      {items.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((a) => (
            <Card key={a._id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{a.businessName || a.user?.name}</h3>
                  <p className="text-xs text-slate-500">{a.user?.name} · {a.user?.email}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
              <p className="mt-3 text-sm text-slate-700">{a.businessDescription || "No description provided."}</p>
              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p><strong>Phone:</strong> {a.phone || "—"}</p>
                <p><strong>Address:</strong> {a.address || "—"}</p>
                {a.documentUrl && <p><strong>Document:</strong> <a href={a.documentUrl} target="_blank" rel="noreferrer" className="text-brand-700 underline">View</a></p>}
                <p><strong>Submitted:</strong> {new Date(a.createdAt).toLocaleString()}</p>
                {a.reviewNote && <p><strong>Review note:</strong> {a.reviewNote}</p>}
              </div>
              {a.status === "pending" && (
                <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                  <Textarea placeholder="Optional review note..." value={note[a._id] || ""} onChange={(e) => setNote({ ...note, [a._id]: e.target.value })} className="min-h-16" />
                  <div className="flex gap-2">
                    <Button disabled={busy === a._id} onClick={() => review(a._id, "approved")}>Approve</Button>
                    <Button variant="danger" disabled={busy === a._id} onClick={() => review(a._id, "rejected")}>Reject</Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={FileCheck2} title="No applications in this view" />}
    </DashboardShell>
  );
}

export default function AdminSellersPage() {
  return <AuthGuard roles={["admin"]}><SellerApplications /></AuthGuard>;
}
