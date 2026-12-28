"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, ShieldBan, ShieldCheck, Store } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, ConfirmDialog, EmptyState, Input, Pagination, StatusBadge, useToast } from "@/components/ui/Primitives";

function ManageUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const data = await api.get(`/admin/users?q=${encodeURIComponent(q)}&page=${page}&limit=15`);
    setUsers(data.users || []);
    setPagination(data.pagination);
  }, [q, page]);

  useEffect(() => { void Promise.resolve().then(load).catch((e) => toast(e.message, "error")); }, [load, toast]);

  async function toggleBan(user) {
    setBusy(true);
    try {
      await api.patch(`/admin/users/${user._id}/ban`, { isBanned: !user.isBanned });
      toast(user.isBanned ? "User unbanned" : "User banned");
      setConfirm(null);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  async function promote(user) {
    setBusy(true);
    try {
      await api.post(`/admin/users/${user._id}/promote-seller`);
      toast("User promoted to approved seller");
      setConfirm(null);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  return (
    <DashboardShell title="Manage Users" subtitle="Inspect accounts, ban abusive users, and approve sellers.">
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="mb-5 flex gap-3">
        <div className="relative flex-1 max-w-md"><Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="pl-9" /></div>
        <Button type="submit">Search</Button>
      </form>
      {users.length ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Seller status</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-slate-100">
                    <td className="px-4 py-3"><p className="font-semibold text-slate-900">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.sellerStatus || "none"} /></td>
                    <td className="px-4 py-3 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {u.role !== "seller" && u.role !== "admin" && (
                          <button onClick={() => setConfirm({ type: "promote", user: u })} className="rounded-lg border border-brand-200 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 flex items-center gap-1"><Store size={13} /> Promote</button>
                        )}
                        {u.role !== "admin" && (
                          <button onClick={() => setConfirm({ type: "ban", user: u })} className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 ${u.isBanned ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50" : "border-rose-200 text-rose-700 hover:bg-rose-50"}`}>
                            {u.isBanned ? <><ShieldCheck size={13} /> Unban</> : <><ShieldBan size={13} /> Ban</>}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : <EmptyState title="No users found" description="Try another search term." />}
      <Pagination pagination={pagination} onPage={setPage} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.type === "ban" ? (confirm.user.isBanned ? "Unban user?" : "Ban user?") : "Promote to seller?"}
        message={confirm?.type === "ban" ? `This will ${confirm.user.isBanned ? "restore" : "block"} ${confirm.user.name}'s access to the marketplace.` : `Grant ${confirm?.user.name} approved seller status immediately.`}
        confirmLabel={confirm?.type === "ban" ? (confirm.user.isBanned ? "Unban" : "Ban") : "Promote"}
        busy={busy}
        onClose={() => setConfirm(null)}
        onConfirm={() => confirm.type === "ban" ? toggleBan(confirm.user) : promote(confirm.user)}
      />
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return <AuthGuard roles={["admin"]}><ManageUsers /></AuthGuard>;
}
