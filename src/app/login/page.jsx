"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache, dashboardPath } from "@/lib/api-client";
import { Button, Card, Input, useToast } from "@/components/ui/Primitives";

function LoginContent() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      clearTokenCache();
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }
      toast("Welcome back to Bechedaw.com!");
      const next = params.get("next");
      router.push(next && next.startsWith("/") ? next : dashboardPath(result.data?.user));
      router.refresh();
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-md flex-col px-6 py-16">
      <Card className="p-8">
        <span className="inline-flex rounded-xl bg-brand-50 p-2.5 text-brand-700"><LogIn size={22} /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to your Bechedaw.com account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <Input label="Password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in..." : "Login"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          New to Bechedaw? <Link href="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link>
        </p>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="mx-auto max-w-md px-6 py-20"><div className="h-96 animate-pulse rounded-2xl bg-slate-200" /></div>}><LoginContent /></Suspense>;
}
