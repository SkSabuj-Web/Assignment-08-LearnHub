"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell, BarChart3, ClipboardList, FolderKanban, Heart, LayoutDashboard,
  Package, ShoppingBag, Store, User, Users, Wallet, FileCheck2, Tag, Star, CreditCard,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { api, dashboardPath } from "@/lib/api-client";

const NAV = {
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: BarChart3, exact: true },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: FileCheck2 },
    { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Tag },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FolderKanban },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: BarChart3, exact: true },
    { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
    { href: "/dashboard/seller/sales", label: "My Sales", icon: ShoppingBag },
    { href: "/dashboard/seller/purchases", label: "My Purchases", icon: Wallet },
    { href: "/dashboard/seller/profile", label: "Business Profile", icon: Store },
  ],
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    { href: "/dashboard/user/seller-application", label: "Become a Seller", icon: Store },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
  ],
};

export default function DashboardShell({ title, subtitle, children }) {
  const { data: session } = authClient.useSession();
  const pathname = usePathname();
  const user = session?.user;
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const links = user ? NAV[user.role] || NAV.user : [];

  useEffect(() => {
    if (!user) return;
    api.get("/notifications?limit=8").then((d) => setNotifications(d.notifications || [])).catch(() => {});
  }, [user]);

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  }

  if (!user) return null;
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:sticky lg:top-24">
        <div className="border-b border-slate-100 px-3 py-2">
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Bechedaw Dashboard</p>
          <p className="mt-1 truncate text-sm font-bold text-slate-900 capitalize">{user.role} space</p>
        </div>
        <nav className="mt-2 flex gap-1 overflow-x-auto lg:flex-col">
          {links.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active ? "bg-brand-700 text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={17} /> {item.label}
              </Link>
            );
          })}
          {(user.role !== "admin") && (
            <Link href={dashboardPath(user)} className="hidden border-t border-slate-100 pt-2 text-xs text-brand-700 lg:block lg:px-3 lg:mt-2">
              Public Marketplace →
            </Link>
          )}
        </nav>
      </aside>

      <div className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <div className="relative">
            <button
              onClick={() => setShowNotifications((v) => !v)}
              className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 hover:border-brand-300"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unread > 0 && <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
            </button>
            {showNotifications && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-sm font-bold">Notifications</span>
                    {unread > 0 && <button onClick={markAllRead} className="text-xs font-semibold text-brand-700">Mark all read</button>}
                  </div>
                  <div className="max-h-80 overflow-y-auto p-2">
                    {notifications.length === 0 ? (
                      <p className="px-3 py-6 text-center text-sm text-slate-500">No notifications yet.</p>
                    ) : notifications.map((n) => (
                      <div key={n._id} className={`rounded-xl px-3 py-2.5 ${n.isRead ? "" : "bg-brand-50/70"}`}>
                        <p className="text-xs font-bold text-slate-900">{n.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
