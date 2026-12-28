"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Store } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, Input, StatusBadge, Textarea, useToast } from "@/components/ui/Primitives";

function SellerApplication() {
  const toast = useToast();
  const router = useRouter();
  const { data: session, refetch } = authClient.useSession();
  const [applications, setApplications] = useState(null);
  const [form, setForm] = useState({ businessName: "", businessDescription: "", nidOrDocument: "" });
  const [busy, setBusy] = useState(false);

  const load = async () => setApplications(await api.get("/seller-applications/me").catch(() => []));
  useEffect(() => { void Promise.resolve().then(load); }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/seller-applications", form);
      toast("Application submitted! An admin will review it shortly.");
      setForm({ businessName: "", businessDescription: "", nidOrDocument: "" });
      await load();
      await refetch();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  const latest = applications?.[0];
  const isApproved = session?.user?.sellerStatus === "approved" || latest?.status === "approved";

  return (
    <DashboardShell title="Become a Seller" subtitle="Apply for a verified seller account to publish listings.">
      {isApproved && (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-4 border-emerald-200 bg-emerald-50 p-5">
          <div><p className="font-bold text-emerald-900">Your seller account is approved!</p><p className="text-sm text-emerald-800">You can now create and manage listings.</p></div>
          <button onClick={() => router.push("/dashboard/seller")} className="btn-primary">Open Seller Dashboard</button>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900"><Store size={19} className="text-brand-700" /> Seller Application</h2>
          <p className="mt-1 text-sm text-slate-600">Provide your business details and an ID or supporting document. Admins review every application.</p>
          <form onSubmit={submit} className="mt-5 space-y-4">
            <Input label="Business / shop name" required minLength={3} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="e.g. Dhaka Bazaar" />
            <Textarea label="What will you sell?" required value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} placeholder="Describe your products and experience (at least 10 characters)" />
            <Textarea label="NID number or supporting document (text / image data URL)" required value={form.nidOrDocument} onChange={(e) => setForm({ ...form, nidOrDocument: e.target.value })} placeholder="NID number or document reference" />
            <Button type="submit" disabled={busy || session?.user?.sellerStatus === "pending"}>
              {busy ? "Submitting..." : session?.user?.sellerStatus === "pending" ? "Application Under Review" : "Submit Application"}
            </Button>
          </form>
        </Card>

        <Card className="h-fit p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900"><FileCheck2 size={18} className="text-brand-700" /> Application History</h2>
          {applications === null ? <p className="mt-4 text-sm text-slate-500">Loading...</p> : applications.length ? (
            <div className="mt-4 space-y-3">
              {applications.map((a) => (
                <div key={a._id} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between"><p className="text-sm font-bold">{a.businessName}</p><StatusBadge status={a.status} /></div>
                  <p className="mt-1 text-xs text-slate-500">{new Date(a.createdAt).toLocaleString()}</p>
                  {a.reviewNote && <p className="mt-2 text-xs text-slate-600">Review note: {a.reviewNote}</p>}
                </div>
              ))}
            </div>
          ) : <p className="mt-4 text-sm text-slate-500">No applications submitted yet.</p>}
        </Card>
      </div>
    </DashboardShell>
  );
}

export default function SellerApplicationPage() {
  return <AuthGuard roles={["user", "seller"]}><SellerApplication /></AuthGuard>;
}
