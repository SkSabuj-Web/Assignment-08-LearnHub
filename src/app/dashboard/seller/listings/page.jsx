"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, formatPrice } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, ConfirmDialog, EmptyState, Pagination, StatusBadge, useToast } from "@/components/ui/Primitives";

function ListingsManager() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState(null);

  const load = useCallback(async () => setData(await api.get(`/listings/mine?page=${page}&limit=10`)), [page]);
  useEffect(() => {
    void Promise.resolve().then(load).catch((e) => toast(e.message, "error"));
  }, [load, toast]);

  async function doRemove() {
    setBusy(true);
    try {
      await api.delete(`/listings/${remove._id}`);
      toast("Listing deleted");
      setRemove(null);
      load();
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DashboardShell title="My Listings" subtitle="Create products, monitor moderation, and update your active listings.">
      <div className="mb-5 flex flex-wrap justify-end gap-3">
        <Link href="/dashboard/seller/listings/create" className="btn-primary">
          <Plus size={16} /> New Listing
        </Link>
      </div>

      {data?.listings?.length ? (
        <>
          <div className="space-y-3">
            {data.listings.map((l) => (
              <Card key={l._id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {l.images?.[0] && <img src={l.images[0]} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">{l.title}</h3>
                    <StatusBadge status={l.status} />
                  </div>
                  <p className="mt-1 text-sm font-extrabold text-brand-700">{formatPrice(l.price)}</p>
                  <p className="text-xs text-slate-500">
                    {l.categoryName} · {l.condition} · {l.location} · {l.views} views
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/dashboard/seller/listings/${l._id}/edit`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-400 hover:text-brand-700"
                    aria-label="Edit"
                  >
                    <Pencil size={16} />
                  </Link>
                  <button
                    onClick={() => setRemove(l)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                    aria-label="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
          <Pagination pagination={data.pagination} onPage={setPage} />
        </>
      ) : data ? (
        <EmptyState
          title="No listings yet"
          description="Create your first listing to start selling on Bechedaw.com."
          action={
            <Link href="/dashboard/seller/listings/create" className="btn-primary">
              <Plus size={16} /> New Listing
            </Link>
          }
        />
      ) : (
        <p className="text-sm text-slate-500">Loading listings...</p>
      )}

      <ConfirmDialog
        open={Boolean(remove)}
        title="Delete listing?"
        message={`Delete "${remove?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        busy={busy}
        onClose={() => setRemove(null)}
        onConfirm={doRemove}
      />
    </DashboardShell>
  );
}

export default function SellerListingsPage() {
  return (
    <AuthGuard roles={["seller"]} approvedSeller>
      <ListingsManager />
    </AuthGuard>
  );
}
