"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api-client";
import AuthGuard from "@/components/auth/AuthGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Button, Card, ConfirmDialog, EmptyState, Input, Textarea, useToast } from "@/components/ui/Primitives";

const BLANK = { name: "", description: "", image: "" };

function AdminCategories() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [editId, setEditId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState(null);

  const load = useCallback(async () => setItems(await api.get("/categories", { auth: false })), []);
  useEffect(() => { void Promise.resolve().then(load).catch((e) => toast(e.message, "error")); }, [load, toast]);

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    try {
      if (editId) await api.put(`/categories/${editId}`, form);
      else await api.post("/categories", form);
      toast(editId ? "Category updated" : "Category created");
      setForm(BLANK);
      setEditId(null);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  async function doRemove() {
    setBusy(true);
    try {
      await api.delete(`/categories/${remove._id}`);
      toast("Category deleted");
      setRemove(null);
      load();
    } catch (err) { toast(err.message, "error"); } finally { setBusy(false); }
  }

  return (
    <DashboardShell title="Categories" subtitle="Manage the categories available to sellers and shoppers.">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {items.length ? items.map((c) => (
            <Card key={c._id} className="flex items-center gap-4 p-4">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-50">{c.image ? <img src={c.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center font-bold text-brand-700">{c.name[0]}</div>}</div>
              <div className="min-w-0 flex-1"><h3 className="font-bold text-slate-900">{c.name}</h3><p className="truncate text-xs text-slate-500">{c.description}</p></div>
              <button onClick={() => { setForm({ name: c.name, description: c.description || "", image: c.image || "" }); setEditId(c._id); }} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Edit"><Pencil size={16} /></button>
              <button onClick={() => setRemove(c)} className="rounded-lg p-2 text-rose-600 hover:bg-rose-50" aria-label="Delete"><Trash2 size={16} /></button>
            </Card>
          )) : <EmptyState title="No categories yet" />}
        </div>
        <Card className="h-fit p-5">
          <h2 className="text-base font-bold">{editId ? "Edit Category" : "New Category"}</h2>
          <form onSubmit={save} className="mt-4 space-y-3">
            <Input label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-20" />
            <Input label="Image URL or data URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <div className="flex gap-2">
              <Button type="submit" disabled={busy}><Plus size={15} /> {editId ? "Save Changes" : "Create"}</Button>
              {editId && <Button variant="secondary" type="button" onClick={() => { setEditId(null); setForm(BLANK); }}>Cancel</Button>}
            </div>
          </form>
        </Card>
      </div>
      <ConfirmDialog open={Boolean(remove)} title="Delete category?" message={`Delete "${remove?.name}"? Categories in use cannot be deleted.`} confirmLabel="Delete" busy={busy} onClose={() => setRemove(null)} onConfirm={doRemove} />
    </DashboardShell>
  );
}

export default function AdminCategoriesPage() {
  return <AuthGuard roles={["admin"]}><AdminCategories /></AuthGuard>;
}
