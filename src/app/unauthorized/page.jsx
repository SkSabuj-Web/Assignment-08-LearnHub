import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600"><ShieldAlert size={28} /></div>
      <h1 className="mt-6 text-2xl font-extrabold text-slate-900">Access restricted</h1>
      <p className="mt-2 text-sm text-slate-600">Your account role does not have permission to view this page.</p>
      <Link href="/" className="btn-primary mt-6">Return Home</Link>
    </main>
  );
}
