"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/api-client";

export default function DashboardIndexPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending) router.replace(dashboardPath(session?.user));
  }, [isPending, session?.user, router]);

  return <main className="mx-auto max-w-md px-6 py-24 text-center text-sm text-slate-500">Opening your dashboard...</main>;
}
