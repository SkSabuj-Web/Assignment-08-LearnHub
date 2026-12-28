"use client";

import Link from "next/link";
import { Heart, MapPin, Tag } from "lucide-react";
import { Badge, Skeleton } from "@/components/ui/Primitives";
import { formatPrice } from "@/lib/api-client";

export const CONDITION_LABEL = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export default function ListingCard({ listing, saved = false, onToggleWishlist }) {
  return (
    <article className="group card-surface flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md">
      <Link href={`/listings/${listing._id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400"><Tag size={36} /></div>
        )}
        {listing.isFeatured && (
          <span className="absolute top-2.5 left-2.5 rounded-full bg-gold-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">Featured</span>
        )}
        {onToggleWishlist && (
          <button
            onClick={(e) => { e.preventDefault(); onToggleWishlist(listing._id); }}
            className={`absolute top-2.5 right-2.5 rounded-full p-2 shadow-sm transition ${saved ? "bg-rose-500 text-white" : "bg-white/90 text-slate-600 hover:text-rose-500"}`}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          >
            <Heart size={16} className={saved ? "fill-current" : ""} />
          </button>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <Badge className="capitalize">{CONDITION_LABEL[listing.condition] || listing.condition}</Badge>
          <span className="text-[11px] font-medium text-slate-500">{listing.categoryName}</span>
        </div>
        <Link href={`/listings/${listing._id}`} className="mt-2 line-clamp-2 text-[15px] font-bold text-slate-900 hover:text-brand-700">
          {listing.title}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{listing.description}</p>
        <div className="mt-auto pt-3">
          <p className="text-xl font-extrabold text-brand-700">{formatPrice(listing.price)}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={13} /> {listing.location}
          </p>
          <Link href={`/listings/${listing._id}`} className="mt-3 inline-flex w-full items-center justify-center rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-800 transition hover:border-brand-600 hover:text-brand-700">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="card-surface overflow-hidden">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-7 w-28" />
      </div>
    </div>
  );
}
