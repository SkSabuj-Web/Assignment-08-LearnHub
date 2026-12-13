"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function PremiumPage() {
  const { data: session, isPending } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [statusState, setStatusState] = useState({
    loadedFor: null,
    isPremium: false,
    premiumSince: null,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending || !session?.user?.email) return;

    let cancelled = false;
    const userEmail = session.user.email;

    async function checkMembership() {
      try {
        const result = await authClient.token();
        const token = result?.data?.token;

        if (!token) {
          if (!cancelled) {
            setStatusState({
              loadedFor: userEmail,
              isPremium: false,
              premiumSince: null,
            });
          }
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/premium-status`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (!cancelled) {
            setStatusState({
              loadedFor: userEmail,
              isPremium: Boolean(data.isPremium),
              premiumSince: data.premiumSince || null,
            });
          }
        } else if (!cancelled) {
          setStatusState({
            loadedFor: userEmail,
            isPremium: false,
            premiumSince: null,
          });
        }
      } catch (err) {
        console.error("Failed to check premium status:", err);
        if (!cancelled) {
          setStatusState({
            loadedFor: userEmail,
            isPremium: false,
            premiumSince: null,
          });
        }
      }
    }

    checkMembership();
    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const checkingStatus =
    Boolean(session?.user?.email) &&
    statusState.loadedFor !== session?.user?.email;
  const isPremium = statusState.isPremium;
  const premiumSince = statusState.premiumSince;

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await authClient.token();
      const token = result?.data?.token;

      if (!token) throw new Error("Please login first.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/create-checkout-session`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Payment failed");
      }

      if (!data.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  if (isPending || checkingStatus) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-white">
        <div className="flex items-center gap-3 text-slate-300">
          <Loader2 className="animate-spin text-cyan-400" size={22} />
          <span>Loading membership details...</span>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16 text-white">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <Crown className="mx-auto mb-4 text-yellow-400" size={38} />
          <h1 className="mb-3 text-2xl font-bold">Login Required</h1>
          <p className="mb-6 text-slate-400">
            Please login first to upgrade to LearnHub Premium Membership.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl bg-cyan-500 px-6 py-3 font-bold text-slate-950 hover:bg-cyan-400"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-lg rounded-2xl border border-cyan-500/30 bg-slate-900 p-8 text-center shadow-xl">
        <Crown className="mx-auto mb-4 text-yellow-400" size={42} />

        <h1 className="mb-3 text-3xl font-bold">LearnHub Premium Membership</h1>

        <p className="mb-6 text-slate-400">
          Unlock premium membership and join upcoming events.
        </p>

        <h2 className="mb-2 text-5xl font-bold text-cyan-400">$1.00</h2>

        <p className="mb-6 text-sm text-slate-400">One-time test payment</p>

        <ul className="mb-8 space-y-2 rounded-xl bg-slate-950/60 p-4 text-left text-sm text-slate-300">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="shrink-0 text-cyan-400" size={16} />
            Join upcoming LearnHub social development events
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="shrink-0 text-cyan-400" size={16} />
            One-time Stripe Checkout test payment (USD)
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="shrink-0 text-cyan-400" size={16} />
            Instant backend verification and activation
          </li>
        </ul>

        {error && (
          <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
            {error}
          </p>
        )}

        {isPremium ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
              <p className="font-semibold">
                You are already a LearnHub Premium member!
              </p>
              {premiumSince && (
                <p className="mt-1 text-xs text-emerald-200/80">
                  Active since {new Date(premiumSince).toLocaleDateString()}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/upcoming-events"
                className="flex-1 rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-400"
              >
                Explore Events
              </Link>
              <Link
                href="/dashboard"
                className="flex-1 rounded-xl border border-slate-700 px-5 py-3 font-semibold text-slate-200 hover:bg-slate-800"
              >
                Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={handlePayment}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <Loader2 className="animate-spin" size={18} />}
              {loading ? "Redirecting to Stripe..." : "Become Premium"}
            </button>

            <Link
              href="/dashboard"
              className="inline-block text-sm text-slate-400 hover:text-cyan-400"
            >
              Back to Dashboard
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
