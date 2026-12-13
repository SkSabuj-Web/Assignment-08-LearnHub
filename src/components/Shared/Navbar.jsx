"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const publicLinks = [
  { name: "Home", href: "/" },
  { name: "Upcoming Events", href: "/upcoming-events" },
];

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  async function handleSignout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 text-white backdrop-blur">
      <nav className="mx-auto flex min-h-20 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Learn<span className="text-cyan-400">Hub</span>
        </Link>

        <div className="flex items-center gap-5">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-slate-300 transition hover:text-cyan-400"
            >
              {link.name}
            </Link>
          ))}

          {!isPending && session && (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-slate-300 transition hover:text-cyan-400"
              >
                Dashboard
              </Link>
              <details className="relative">
                <summary className="cursor-pointer list-none rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-700">
                  My Account
                </summary>

                <div className="absolute right-0 mt-3 flex w-52 flex-col rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
                  <Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm hover:bg-slate-800">
                    Dashboard
                  </Link>
                  <Link href="/dashboard/premium" className="rounded-lg px-3 py-2 text-sm text-cyan-400 hover:bg-slate-800">
                    Premium Membership
                  </Link>
                  <Link href="/create-event" className="rounded-lg px-3 py-2 text-sm hover:bg-slate-800">
                    Create Event
                  </Link>
                  <Link href="/manage-events" className="rounded-lg px-3 py-2 text-sm hover:bg-slate-800">
                    Manage Events
                  </Link>
                  <Link href="/joined-events" className="rounded-lg px-3 py-2 text-sm hover:bg-slate-800">
                    Joined Events
                  </Link>
                  <button
                    onClick={handleSignout}
                    className="mt-2 rounded-lg border-t border-slate-700 px-3 py-2 text-left text-sm text-red-400 hover:bg-slate-800"
                  >
                    Sign Out
                  </button>
                </div>
              </details>
            </>
          )}

          {!isPending && !session && (
            <>
              <Link href="/login" className="text-sm text-slate-300 hover:text-cyan-400">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
