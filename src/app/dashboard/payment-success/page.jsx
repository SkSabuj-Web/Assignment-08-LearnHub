"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function PaymentSuccessPage() {
  const { data: session, isPending } = authClient.useSession();
  const hasVerifiedRef = useRef(false);
  const [state, setState] = useState({
    status: "loading", // "loading" | "success" | "error"
    message: "Verifying your Stripe payment...",
  });

  useEffect(() => {
    if (isPending || hasVerifiedRef.current) return;

    async function verifyPayment() {
      hasVerifiedRef.current = true;

      try {
        const sessionId = new URLSearchParams(window.location.search).get(
          "session_id"
        );

        if (!sessionId) {
          throw new Error("Payment session not found.");
        }

        const result = await authClient.token();
        const token = result?.data?.token;

        if (!token) {
          throw new Error("Please login to verify your payment.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/verify-payment`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionId }),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Payment verification failed.");
        }

        setState({
          status: "success",
          message:
            data.message || "Premium membership activated successfully!",
        });
      } catch (error) {
        setState({
          status: "error",
          message: error.message || "Could not verify payment.",
        });
      }
    }

    verifyPayment();
  }, [isPending, session]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16 text-white">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center shadow-xl">
        {state.status === "loading" && (
          <Loader2
            className="mx-auto mb-5 animate-spin text-cyan-400"
            size={48}
          />
        )}

        {state.status === "success" && (
          <CheckCircle2
            className="mx-auto mb-5 text-emerald-400"
            size={48}
          />
        )}

        {state.status === "error" && (
          <XCircle className="mx-auto mb-5 text-red-400" size={48} />
        )}

        <h1
          className={`mb-4 text-3xl font-bold ${
            state.status === "error"
              ? "text-red-400"
              : state.status === "success"
                ? "text-emerald-400"
                : "text-cyan-400"
          }`}
        >
          {state.status === "loading"
            ? "Verifying Payment"
            : state.status === "success"
              ? "Payment Verified"
              : "Verification Failed"}
        </h1>

        <p className="mb-8 text-slate-300">{state.message}</p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="rounded-xl bg-cyan-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            Go to Dashboard
          </Link>

          {state.status === "success" && (
            <Link
              href="/upcoming-events"
              className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Explore Events
            </Link>
          )}

          {state.status === "error" && (
            <Link
              href="/dashboard/premium"
              className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Try Again
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
