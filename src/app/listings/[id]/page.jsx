"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye, Heart, MapPin, ShieldCheck, Star, Store, Tag } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { api, formatPrice } from "@/lib/api-client";
import { Button, EmptyState, Input, RatingStars, Skeleton, useToast } from "@/components/ui/Primitives";
import { CONDITION_LABEL } from "@/components/listings/ListingCard";

export default function ListingDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");
  const [shipping, setShipping] = useState({ street: "", city: "", postalCode: "", phone: "" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, revs] = await Promise.all([
        api.get(`/listings/${id}`, { auth: false }),
        api.get(`/listings/${id}/reviews`, { auth: false }),
      ]);
      setListing(data);
      setReviews(revs || []);
      if (session?.user) {
        const wishlist = await api.get("/wishlist").catch(() => []);
        setSaved(wishlist.some((l) => String(l._id) === String(id)));
      }
    } catch (err) {
      setError(err.status === 404 ? "Listing not found or not available." : err.message);
    } finally {
      setLoading(false);
    }
  }, [id, session]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function toggleWishlist() {
    if (!session?.user) {
      toast("Please log in to save listings.", "info");
      router.push(`/login?next=/listings/${id}`);
      return;
    }
    try {
      if (saved) {
        await api.delete(`/wishlist/${id}`);
        setSaved(false);
        toast("Removed from wishlist", "info");
      } else {
        await api.post(`/wishlist/${id}`);
        setSaved(true);
        toast("Saved to wishlist");
      }
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function buyNow(e) {
    e.preventDefault();
    setBuyError("");
    if (!session?.user) {
      toast("Please log in to purchase.", "info");
      router.push(`/login?next=/listings/${id}`);
      return;
    }
    if (!shipping.street || !shipping.city || !shipping.phone) {
      setBuyError("Street, city, and phone are required.");
      return;
    }
    setBuying(true);
    try {
      const checkout = await api.post("/checkout", { listingId: id, shippingAddress: shipping });
      window.location.href = checkout.url;
    } catch (err) {
      setBuyError(err.message);
      setBuying(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-8 lg:grid-cols-2"><Skeleton className="aspect-[4/3]" /><div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-8 w-32" /><Skeleton className="h-40" /></div></div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <EmptyState icon={Tag} title="Listing unavailable" description={error || "This listing could not be loaded."} action={<Link href="/listings" className="btn-primary">Browse Listings</Link>} />
      </main>
    );
  }

  const isOwn = session?.user && String(listing.seller?.id) === String(session.user.id);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/listings" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700"><ArrowLeft size={16} /> Back to listings</Link>
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        {/* Gallery */}
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {listing.images?.[activeImage] ? (
              <img src={listing.images[activeImage]} alt={listing.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400"><Tag size={48} /></div>
            )}
          </div>
          {listing.images?.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {listing.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === activeImage ? "border-brand-600" : "border-transparent"}`}>
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info + Purchase */}
        <div className="space-y-5">
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">{listing.categoryName}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{CONDITION_LABEL[listing.condition] || listing.condition}</span>
              {listing.isFeatured && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Featured</span>}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 md:text-3xl">{listing.title}</h1>
            <p className="mt-2 text-3xl font-black text-brand-700">{formatPrice(listing.price)}</p>
            <p className="mt-2 flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><MapPin size={14} /> {listing.location}</span>
              <span className="flex items-center gap-1"><Eye size={14} /> {listing.views} views</span>
            </p>
            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-700">{listing.description}</p>

            {listing.seller && (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800">
                  {listing.seller.name?.[0]?.toUpperCase() || <Store size={18} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{listing.seller.businessName || listing.seller.name}</p>
                  <p className="text-xs text-slate-500">Verified Bechedaw seller</p>
                </div>
                <ShieldCheck size={18} className="text-brand-700" />
              </div>
            )}

            <div className="mt-5 flex gap-3">
              <button onClick={toggleWishlist} className="btn-secondary">
                <Heart size={16} className={saved ? "fill-rose-500 text-rose-500" : ""} /> {saved ? "Saved" : "Save"}
              </button>
            </div>
          </div>

          {!isOwn && listing.status === "approved" && (
            <form onSubmit={buyNow} className="card-surface p-6">
              <h2 className="text-lg font-bold text-slate-900">Buy Now</h2>
              <p className="mt-1 text-xs text-slate-500">Pay securely with Stripe Checkout. The final price is always verified from the database.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Input label="Street address" required value={shipping.street} onChange={(e) => setShipping({ ...shipping, street: e.target.value })} placeholder="House, road, area" />
                <Input label="City" required value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="Dhaka" />
                <Input label="Postal code" value={shipping.postalCode} onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })} placeholder="1200" />
                <Input label="Phone" required value={shipping.phone} onChange={(e) => setShipping({ ...shipping, phone: e.target.value })} placeholder="+880 1..." />
              </div>
              {buyError && <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{buyError}</p>}
              <Button type="submit" disabled={buying} className="mt-4 w-full">
                {buying ? "Creating secure checkout..." : `Buy Now — ${formatPrice(listing.price)}`}
              </Button>
            </form>
          )}
          {isOwn && <div className="card-surface p-4 text-sm text-slate-600">This is your listing. Manage it from your <Link href="/dashboard/seller/listings" className="font-semibold text-brand-700 underline">seller dashboard</Link>.</div>}
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <h2 className="text-xl font-extrabold text-slate-900">Reviews ({reviews.length})</h2>
        {reviews.length ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <div key={r._id} className="card-surface p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{r.reviewer?.name || "Buyer"}</p>
                  <RatingStars rating={r.rating} />
                </div>
                <p className="mt-2 text-sm text-slate-600">{r.comment || "No comment provided."}</p>
                <p className="mt-2 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500"><Star size={18} /> No reviews yet for this listing.</div>
        )}
      </section>
    </main>
  );
}
