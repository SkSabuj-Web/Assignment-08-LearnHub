"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Search, Settings, ShoppingBag, Store, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache, dashboardPath } from "@/lib/api-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Browse Listings", href: "/listings" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const user = session?.user;
  const dash = dashboardPath(user);

  function handleSearch(e) {
    e.preventDefault();
    router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
    setMobileOpen(false);
  }

  async function handleSignout() {
    clearTokenCache();
    setMenuOpen(false);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex min-h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-lg font-black text-white">B</span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Bechedaw<span className="text-brand-700">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-slate-600 transition hover:text-brand-700">
              {link.name}
            </Link>
          ))}
        </nav>

        <form onSubmit={handleSearch} className="ml-auto hidden max-w-xs flex-1 md:block">
          <div className="relative">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-200" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-brand-300"
              >
                {user.image || user.profileImage ? (
                  <img src={user.image || user.profileImage} alt="" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-800">
                    {(user.name || "U")[0].toUpperCase()}
                  </span>
                )}
                <span className="max-w-24 truncate">{user.name?.split(" ")[0]}</span>
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl animate-fade-in-up">
                    <div className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
                      Signed in as <strong className="text-slate-800">{user.email}</strong>
                    </div>
                    <Link href={dash} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                    {user.role === "seller" && user.sellerStatus === "approved" && (
                      <Link href="/dashboard/seller/listings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                        <Store size={16} /> My Listings
                      </Link>
                    )}
                    <Link href={user.role === "seller" && user.sellerStatus === "approved" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                      <ShoppingBag size={16} /> My Orders
                    </Link>
                    <Link href={user.role === "seller" && user.sellerStatus === "approved" ? "/dashboard/seller/profile" : "/dashboard/user/profile"} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                      <Settings size={16} /> Profile Settings
                    </Link>
                    <button onClick={handleSignout} className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold text-slate-700 hover:text-brand-700">Login</Link>
              <Link href="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="ml-auto rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products..." className="field-input pl-9" />
          </form>
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {link.name}
              </Link>
            ))}
            {user ? (
              <>
                <Link href={dash} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-semibold text-brand-700">Dashboard</Link>
                <Link href="/dashboard/user/orders" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-slate-700">My Orders</Link>
                <button onClick={handleSignout} className="rounded-lg px-3 py-2 text-left text-sm text-rose-600">Logout</button>
              </>
            ) : (
              <div className="mt-2 flex gap-3">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">Login</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
