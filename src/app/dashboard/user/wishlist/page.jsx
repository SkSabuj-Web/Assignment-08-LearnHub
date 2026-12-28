"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import ListingCard from "@/components/listings/ListingCard";
import { EmptyState, useToast } from "@/components/ui/Primitives";

function Wishlist() {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const load = useCallback(async () => setItems(await api.get("/wishlist")), []);
  useEffect(() => { void Promise.resolve().then(load).catch(() => setItems([])); }, [load]);

  async function remove(id) {
    try {
      await api.delete(`/wishlist/${id}`);
      toast("Removed from wishlist", "info");
      load();
    } catch (err) { toast(err.message, "error"); }
  }

  return (
    <DashboardShell title="My Wishlist" subtitle="Saved listings you want to keep an eye on.">
      {items === null ? <p className="text-sm text-slate-500">Loading wishlist...</p> : items.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((l) => <ListingCard key={l._id} listing={l} saved onToggleWishlist={remove} />)}
        </div>
      ) : (
        <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any listing to save it here." action={<Link href="/listings" className="btn-primary">Browse Listings</Link>} />
      )}
    </DashboardShell>
  );
}

export default function WishlistPage() {
  return <AuthGuard><Wishlist /></AuthGuard>;
}
