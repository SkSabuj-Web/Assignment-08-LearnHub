
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Crown,
  CalendarDays,
  CheckCircle2,
  ShieldAlert,
  CalendarCheck,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [membership, setMembership] = useState({
    loadedFor: null,
    isPremium: false,
    premiumSince: null,
    error: "",
  });

  // Get role from Better Auth session
  const userRole = (
    session?.user?.role || "student"
  ).toLowerCase();

  const roleConfig = {
    admin: {
      label: "Admin",
      className:
        "border-purple-500/40 bg-purple-500/10 text-purple-300",
    },
    teacher: {
      label: "Teacher",
      className:
        "border-blue-500/40 bg-blue-500/10 text-blue-300",
    },
    student: {
      label: "Student",
      className:
        "border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
    },
  };

  const currentRole =
    roleConfig[userRole] || roleConfig.student;

  useEffect(() => {
    if (isPending || !session?.user?.email) return;

    let cancelled = false;
    const userEmail = session.user.email;

    async function loadMembershipStatus() {
      try {
        const result = await authClient.token();
        const token = result?.data?.token;

        if (!token) {
          if (!cancelled) {
            setMembership({
              loadedFor: userEmail,
              isPremium: false,
              premiumSince: null,
              error: "",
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

        if (!response.ok) {
          throw new Error("Could not load membership status.");
        }

        const data = await response.json();

        if (!cancelled) {
          setMembership({
            loadedFor: userEmail,
            isPremium: Boolean(data.isPremium),
            premiumSince: data.premiumSince || null,
            error: "",
          });
        }
      } catch (err) {
        if (!cancelled) {
          setMembership({
            loadedFor: userEmail,
            isPremium: false,
            premiumSince: null,
            error: err.message,
          });
        }
      }
    }

    loadMembershipStatus();

    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const membershipLoading =
    Boolean(session?.user?.email) &&
    membership.loadedFor !== session?.user?.email;

  if (isPending) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-5xl text-slate-400">
          Loading dashboard...
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16 text-white">
        <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <h1 className="mb-3 text-2xl font-bold">
            Login Required
          </h1>

          <p className="mb-6 text-slate-400">
            Please login to view your LearnHub dashboard and membership status.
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
      <div className="mx-auto max-w-5xl">

        {/* Dashboard Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="mb-2 text-3xl font-bold">
              My Dashboard
            </h1>

            <p className="text-slate-400">
              Welcome back,{" "}
              <span className="font-medium text-white">
                {session.user?.name || session.user?.email}
              </span>
              .
            </p>

            {/* User Role Badge */}
            <div className="mt-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${currentRole.className}`}
              >
                <ShieldCheck size={16} />
                {currentRole.label}
              </span>
            </div>
          </div>

          {!membershipLoading && (
            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
                membership.isPremium
                  ? "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border border-amber-500/40 bg-amber-500/10 text-amber-300"
              }`}
            >
              {membership.isPremium ? (
                <>
                  <CheckCircle2 size={16} />
                  Premium Member
                </>
              ) : (
                <>
                  <ShieldAlert size={16} />
                  Free Plan
                </>
              )}
            </span>
          )}
        </div>

        {/* Membership Status */}
        <div className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                Membership Status
              </h2>

              {membershipLoading ? (
                <p className="mt-1 text-sm text-slate-400">
                  Checking membership status...
                </p>
              ) : membership.isPremium ? (
                <p className="mt-1 text-sm text-emerald-300">
                  Your LearnHub Premium Membership is active
                  {membership.premiumSince
                    ? ` since ${new Date(
                        membership.premiumSince
                      ).toLocaleDateString()}.`
                    : "."}
                </p>
              ) : (
                <p className="mt-1 text-sm text-slate-400">
                  Upgrade to LearnHub Premium ($1.00 one-time test payment) to
                  join upcoming events.
                </p>
              )}

              {membership.error && (
                <p className="mt-2 text-sm text-red-400">
                  {membership.error}
                </p>
              )}
            </div>

            {!membershipLoading && !membership.isPremium && (
              <Link
                href="/dashboard/premium"
                className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
              >
                Upgrade to Premium
              </Link>
            )}
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="grid gap-6 md:grid-cols-2">

          <Link
            href="/dashboard/premium"
            className="rounded-2xl border border-cyan-500/30 bg-slate-900 p-8 transition hover:border-cyan-400"
          >
            <Crown className="mb-4 text-yellow-400" size={36} />
            <h2 className="mb-2 text-xl font-bold">
              Premium Membership
            </h2>
            <p className="text-slate-400">
              {membership.isPremium
                ? "View your active LearnHub Premium membership details."
                : "Upgrade your account and unlock event joining access."}
            </p>
          </Link>

          <Link
            href="/upcoming-events"
            className="rounded-2xl border border-slate-700 bg-slate-900 p-8 transition hover:border-cyan-400"
          >
            <CalendarDays className="mb-4 text-cyan-400" size={36} />
            <h2 className="mb-2 text-xl font-bold">
              Upcoming Events
            </h2>
            <p className="text-slate-400">
              Explore upcoming community and learning events.
            </p>
          </Link>

          <Link
            href="/joined-events"
            className="rounded-2xl border border-slate-700 bg-slate-900 p-8 transition hover:border-cyan-400"
          >
            <CalendarCheck className="mb-4 text-emerald-400" size={36} />
            <h2 className="mb-2 text-xl font-bold">
              Joined Events
            </h2>
            <p className="text-slate-400">
              View events you have registered to attend.
            </p>
          </Link>

          <Link
            href="/manage-events"
            className="rounded-2xl border border-slate-700 bg-slate-900 p-8 transition hover:border-cyan-400"
          >
            <FolderKanban className="mb-4 text-indigo-400" size={36} />
            <h2 className="mb-2 text-xl font-bold">
              Manage Events
            </h2>
            <p className="text-slate-400">
              Create, update, or remove events you organized.
            </p>
          </Link>

        </div>
      </div>
    </main>
  );
}
