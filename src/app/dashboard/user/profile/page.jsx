"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, useToast } from "@/components/ui/Primitives";

function ProfileSettings() {
  const toast = useToast();
  const { data: session, refetch } = authClient.useSession();
  const [form, setForm] = useState({ name: "", phone: "", address: "", profileImage: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/auth/me").then((d) => {
      const u = d.user || d;
      setForm({
        name: u.name || "",
        phone: u.phone || "",
        address: u.address || "",
        profileImage: u.profileImage || "",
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
      toast("Profile updated");
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  const isSeller = session?.user?.role === "seller";

  return (
    <DashboardShell title="Profile Settings" subtitle="Keep your contact and business details up to date.">
      <Card className="max-w-2xl p-6">
        <form onSubmit={save} className="space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" value={session?.user?.email || ""} disabled />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+880 1..." />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Area, city" />
          <Input label="Profile image URL or data URL" value={form.profileImage} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} />
          {isSeller && (
            <>
              <Input label="Business name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
              <Input label="Business description" value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} />
            </>
          )}
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save Changes"}</Button>
        </form>
      </Card>
    </DashboardShell>
  );
}

export default function ProfileSettingsPage() {
  return <AuthGuard><ProfileSettings /></AuthGuard>;
}
