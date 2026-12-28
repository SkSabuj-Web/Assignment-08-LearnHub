"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban } from "lucide-react";
import { api } from "@/lib/api-client";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";

export default function CategoriesPage() {
  const [categories, setCategories] = useState(null);
  useEffect(() => { api.get("/categories?activeOnly=true", { auth: false }).then(setCategories).catch(() => setCategories([])); }, []);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Discover</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Categories</h1>
      <p className="mt-2 text-sm text-slate-600">Browse approved listings by category.</p>
      {categories === null ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : categories.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link key={cat._id} href={`/listings?category=${cat._id}`} className="group card-surface overflow-hidden transition hover:border-brand-400 hover:shadow-md">
              <div className="h-32 overflow-hidden bg-brand-50">
                {cat.image ? <img src={cat.image} alt="" className="h-full w-full object-cover transition group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-3xl font-black text-brand-700">{cat.name[0]}</div>}
              </div>
              <div className="flex items-center justify-between p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{cat.name}</h2>
                  <p className="mt-1 text-sm text-slate-500">{cat.description}</p>
                </div>
                <ArrowRight size={18} className="shrink-0 text-brand-700" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8"><EmptyState icon={FolderKanban} title="No categories available yet" /></div>
      )}
    </main>
  );
}
