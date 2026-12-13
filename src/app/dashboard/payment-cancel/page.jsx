import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16 text-white">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center shadow-xl">
        <XCircle className="mx-auto mb-5 text-red-400" size={48} />

        <h1 className="mb-4 text-3xl font-bold text-red-400">
          Payment Cancelled
        </h1>

        <p className="mb-8 text-slate-300">
          Your payment was cancelled. No payment has been completed. You can try
          again anytime.
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard/premium"
            className="rounded-xl bg-cyan-500 px-6 py-3 font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            Try Again
          </Link>

          <Link
            href="/dashboard"
            className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
