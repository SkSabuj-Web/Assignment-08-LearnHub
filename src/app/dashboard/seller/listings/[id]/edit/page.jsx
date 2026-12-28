"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { api } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, EmptyState, Input, Select, Skeleton, Textarea, useToast } from "@/components/ui/Primitives";

function EditListingForm() {
  const { id } = useParams();
  const router = useRouter();
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "",
    imageUrl: "",
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get(`/listings/${id}`),
      api.get("/categories?activeOnly=true", { auth: false }),
    ])
      .then(([listing, cats]) => {
        if (!active) return;
        const ownerId = listing.seller?.id || listing.sellerId;
        if (session?.user?.id && ownerId && String(ownerId) !== String(session.user.id)) {
          setError("You can only edit your own listings.");
          setLoading(false);
          return;
        }
        setCategories(cats || []);
        setForm({
          title: listing.title || "",
          description: listing.description || "",
          categoryId: String(listing.categoryId || ""),
          condition: listing.condition || "used",
          price: String(listing.price ?? ""),
          location: listing.location || "",
          imageUrl: listing.images?.[0] || "",
        });
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Listing not found.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, session?.user?.id]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`/listings/${id}`, {
        title: form.title,
        description: form.description,
        categoryId: form.categoryId,
        condition: form.condition,
        price: Number(form.price),
        location: form.location,
        images: form.imageUrl ? [form.imageUrl] : [],
      });
      toast("Listing updated and resubmitted for moderation");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast(err.message || "Failed to update listing", "error");
      setBusy(false);
    }
  }

  return (
    <DashboardShell title="Edit Listing" subtitle="Update product details. Edited listings are re-checked by an admin.">
      <div className="mb-4">
        <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft size={16} /> Back to My Listings
        </Link>
      </div>

      {loading ? (
        <Skeleton className="h-96 max-w-3xl" />
      ) : error ? (
        <EmptyState
          title="Cannot edit listing"
          description={error}
          action={<Link href="/dashboard/seller/listings" className="btn-primary">Back to My Listings</Link>}
        />
      ) : (
        <Card className="max-w-3xl p-6">
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              minLength={5}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2"
            />
            <Textarea
              label="Description"
              required
              minLength={10}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2"
            />
            <Select label="Category" required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </Select>
            <Select label="Condition" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </Select>
            <Input
              label={`Price (${(process.env.NEXT_PUBLIC_CURRENCY || "usd").toUpperCase()})`}
              type="number"
              min="1"
              step="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
            <Input
              label="Location"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              label="Image URL or data URL"
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="sm:col-span-2"
            />
            {form.imageUrl && (
              <div className="sm:col-span-2">
                <img src={form.imageUrl} alt="Preview" className="h-36 w-48 rounded-xl border border-slate-200 object-cover" />
              </div>
            )}
            <div className="flex gap-3 pt-2 sm:col-span-2">
              <Button type="submit" disabled={busy}>
                <Save size={16} /> {busy ? "Saving..." : "Save Changes"}
              </Button>
              <Link href="/dashboard/seller/listings" className="btn-secondary">Cancel</Link>
            </div>
          </form>
        </Card>
      )}
    </DashboardShell>
  );
}

export default function EditListingPage() {
  return (
    <AuthGuard roles={["seller"]} approvedSeller>
      <EditListingForm />
    </AuthGuard>
  );
}
