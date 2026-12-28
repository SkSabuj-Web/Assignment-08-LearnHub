"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, Textarea, useToast } from "@/components/ui/Primitives";

function BusinessProfile() {
  const toast = useToast();
  const { refetch } = authClient.useSession();
  const [form, setForm] = useState({ name: "", phone: "", address: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/auth/me").then((d) => {
      const u = d.user || d;
      setForm({
        name: u.name || "",
        phone: u.phone || "",
        address: u.address || "",
        businessName: u.businessName || "",
        businessDescription: u.businessDescription || "",
      });
    }).catch(() => {});
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch("/users/me", form);
      await refetch();
      toast("Business profile saved");
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  return (
    <DashboardShell title="Business Profile" subtitle="Your public seller identity shown on listings.">
      <Card className="max-w-2xl p-6">
        <form onSubmit={save} className="space-y-4">
          <Input label="Contact name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Business name" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          <Textarea label="Business description" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save Business Profile"}</Button>
        </form>
      </Card>
    </DashboardShell>
  );
}

export default function SellerProfilePage() {
  return <AuthGuard roles={["seller"]} approvedSeller><BusinessProfile /></AuthGuard>;
}
