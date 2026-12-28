"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, ConfirmDialog, EmptyState, RatingStars, useToast } from "@/components/ui/Primitives";

function AdminReviews() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => setItems(await api.get("/admin/reviews?limit=50")), []);
  useEffect(() => { void Promise.resolve().then(load).catch((e) => toast(e.message, "error")); }, [load, toast]);

  async function doRemove() {
    setBusy(true);
    try {
      await api.delete(`/admin/reviews/${remove._id}`);
      toast("Review removed");
      setRemove(null);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  return (
    <DashboardShell title="Reviews" subtitle="Moderate community reviews.">
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((r) => (
            <Card key={r._id} className="p-5">
              <div className="flex items-start justify-between"><div><p className="text-sm font-bold">{r.reviewer?.name || "Buyer"}</p><p className="text-xs text-slate-500">{r.listing?.title || "Listing"}</p></div><RatingStars rating={r.rating} /></div>
              <p className="mt-3 text-sm text-slate-700">{r.comment || "No comment"}</p>
              <div className="mt-4 flex items-center justify-between"><span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span><button onClick={() => setRemove(r)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" aria-label="Delete review"><Trash2 size={16} /></button></div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No reviews yet" />}
      <ConfirmDialog open={Boolean(remove)} title="Remove review?" message="This permanently deletes the review." confirmLabel="Remove" busy={busy} onClose={() => setRemove(null)} onConfirm={doRemove} />
    </DashboardShell>
  );
}

export default function AdminReviewsPage() {
  return <AuthGuard roles={["admin"]}><AdminReviews /></AuthGuard>;
}
