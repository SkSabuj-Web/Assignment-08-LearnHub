"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/Primitives";

export default function AuthGuard({ children, roles = [], approvedSeller = false }) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();
  const user = session?.user;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (roles.length && !roles.includes(user.role)) {
      router.replace("/unauthorized");
      return;
    }
    if (approvedSeller && (user.role !== "seller" || user.sellerStatus !== "approved")) {
      router.replace("/dashboard/seller/pending");
    }
  }, [isPending, user, roles, approvedSeller, pathname, router]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500"><Loader2 size={16} className="animate-spin" /> Loading your session...</div>
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-28" />)}
        </div>
      </main>
    );
  }

  if (!user || (roles.length && !roles.includes(user.role))) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-xl font-bold">Checking access...</h1>
        <Link href="/login" className="mt-4 inline-block text-brand-700 underline">Go to login</Link>
      </main>
    );
  }

  if (approvedSeller && (user.role !== "seller" || user.sellerStatus !== "approved")) {
    return (
      <main className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="text-xl font-bold">Seller approval required</h1>
        <Link href="/dashboard/seller/pending" className="mt-4 inline-block text-brand-700 underline">View application status</Link>
      </main>
    );
  }

  return children;
}
