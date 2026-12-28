"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, EmptyState, RatingStars } from "@/components/ui/Primitives";

function MyReviews() {
  const [items, setItems] = useState(null);
  useEffect(() => { api.get("/reviews/mine").then(setItems).catch(() => setItems([])); }, []);

  return (
    <DashboardShell title="My Reviews" subtitle="Reviews you have written for delivered orders.">
      {items === null ? <p className="text-sm text-slate-500">Loading reviews...</p> : items.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((r) => (
            <Card key={r._id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <Link href={`/listings/${r.listingId}`} className="text-sm font-bold text-slate-900 hover:text-brand-700">{r.listing?.title || "Listing"}</Link>
                <RatingStars rating={r.rating} />
              </div>
              <p className="mt-3 text-sm text-slate-600">{r.comment || "No comment"}</p>
              <p className="mt-3 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
            </Card>
          ))}
        </div>
      ) : <EmptyState icon={Star} title="No reviews yet" description="You can review a paid order once it has been delivered." action={<Link href="/dashboard/user/orders" className="btn-primary">My Orders</Link>} />}
    </DashboardShell>
  );
}

export default function MyReviewsPage() {
  return <AuthGuard><MyReviews /></AuthGuard>;
}
