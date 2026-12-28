"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, StatusBadge } from "@/components/ui/Primitives";

function PendingSeller() {
  const { data: session, refetch } = authClient.useSession();
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    api.get("/seller-applications/me").then(setApplications).catch(() => []);
  }, []);

  const status = session?.user?.sellerStatus;
  const latest = applications[0];

  return (
    <DashboardShell title="Seller Approval" subtitle="Your seller status and application progress.">
      <Card className="max-w-2xl p-8">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${status === "rejected" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}>
          {status === "rejected" ? <XCircle size={24} /> : <Clock size={24} />}
        </div>
        <h2 className="mt-5 text-xl font-extrabold text-slate-900">
          {status === "approved" ? "You are an approved seller" : status === "rejected" ? "Application not approved" : "Application under review"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {status === "approved"
            ? "Your seller account is active. Publish your products now."
            : status === "rejected"
            ? "You can submit a new seller application with updated details from your user dashboard."
            : "An administrator is reviewing your business details. You will receive a notification once a decision is made."}
        </p>
        {latest && (
          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-center justify-between"><p className="text-sm font-bold">{latest.businessName}</p><StatusBadge status={latest.status} /></div>
            <p className="mt-1 text-xs text-slate-500">Submitted {new Date(latest.createdAt).toLocaleString()}</p>
            {latest.reviewNote && <p className="mt-2 text-xs text-slate-700">Review note: {latest.reviewNote}</p>}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {status === "approved" ? (
            <button onClick={() => refetch()} className="btn-primary">Refresh Status</button>
          ) : (
            <Link href="/dashboard/user/seller-application" className="btn-secondary">Application Details</Link>
          )}
          <Link href="/listings" className="btn-secondary">Browse Marketplace</Link>
        </div>
      </Card>
    </DashboardShell>
  );
}

export default function PendingSellerPage() {
  return <AuthGuard roles={["user", "seller"]}><PendingSeller /></AuthGuard>;
}
