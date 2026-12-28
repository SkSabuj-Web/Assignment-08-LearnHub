"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache, dashboardPath } from "@/lib/api-client";
import { Button, Card, Input, useToast } from "@/components/ui/Primitives";

function RegisterContent() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: params.get("role") === "seller" ? "seller" : "user",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      clearTokenCache();
      const result = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      if (result.error) {
        setError(result.error.message || "Could not create account.");
        return;
      }
      toast(form.role === "seller" ? "Account created! Complete your seller application next." : "Welcome to Bechedaw.com!");
      router.push(dashboardPath(result.data?.user));
      router.refresh();
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Card className="p-8">
        <span className="inline-flex rounded-xl bg-brand-50 p-2.5 text-brand-700"><UserPlus size={22} /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Join Bechedaw.com</h1>
        <p className="mt-1 text-sm text-slate-500">Create a buyer account or apply to become a seller.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Input label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <div>
            <label className="field-label">Account type</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: "user", title: "Buyer", desc: "Browse and purchase" },
                { value: "seller", title: "Seller", desc: "Apply to sell items" },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  onClick={() => setForm({ ...form, role: opt.value })}
                  className={`rounded-xl border p-3 text-left transition ${form.role === opt.value ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                  <p className="text-xs text-slate-500">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
          <Input label="Password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" />
          <Input label="Confirm password" type="password" required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Creating account..." : "Create Account"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Login</Link>
        </p>
      </Card>
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<div className="mx-auto max-w-md px-6 py-20"><div className="h-96 animate-pulse rounded-2xl bg-slate-200" /></div>}><RegisterContent /></Suspense>;
}
