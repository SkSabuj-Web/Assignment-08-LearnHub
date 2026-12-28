"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, Select, Textarea, useToast } from "@/components/ui/Primitives";

function CreateListingForm() {
  const toast = useToast();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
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
    api.get("/categories?activeOnly=true", { auth: false }).then(setCategories).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/listings", {
        title: form.title,
        description: form.description,
        categoryId: form.categoryId,
        condition: form.condition,
        price: Number(form.price),
        location: form.location,
        images: form.imageUrl ? [form.imageUrl] : [],
      });
      toast("Listing submitted for admin approval");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast(err.message || "Failed to create listing", "error");
      setBusy(false);
    }
  }

  return (
    <DashboardShell title="Create Listing" subtitle="Publish a new item to the Bechedaw.com marketplace.">
      <div className="mb-4">
        <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft size={16} /> Back to My Listings
        </Link>
      </div>

      <Card className="max-w-3xl p-6">
        <p className="text-xs text-slate-500">Every new listing is reviewed by an admin before appearing publicly.</p>
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            label="Title"
            required
            minLength={5}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. iPhone 12 64GB"
            className="sm:col-span-2"
          />
          <Textarea
            label="Description"
            required
            minLength={10}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Condition, included accessories, reason for selling..."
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
            placeholder="Area, city"
          />
          <Input
            label="Image URL or data URL"
            required
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://... or data:image/..."
            className="sm:col-span-2"
          />
          {form.imageUrl && (
            <div className="sm:col-span-2">
              <img src={form.imageUrl} alt="Preview" className="h-36 w-48 rounded-xl border border-slate-200 object-cover" />
            </div>
          )}
          <div className="flex gap-3 pt-2 sm:col-span-2">
            <Button type="submit" disabled={busy || !categories.length}>
              <Plus size={16} /> {busy ? "Submitting..." : "Submit Listing"}
            </Button>
            <Link href="/dashboard/seller/listings" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </Card>
    </DashboardShell>
  );
}

export default function CreateListingPage() {
  return (
    <AuthGuard roles={["seller"]} approvedSeller>
      <CreateListingForm />
    </AuthGuard>
  );
}
