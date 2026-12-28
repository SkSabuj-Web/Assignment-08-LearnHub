"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PackageSearch, Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api-client";
import { EmptyState, Pagination, Skeleton } from "@/components/ui/Primitives";
import ListingCard, { ListingCardSkeleton } from "@/components/listings/ListingCard";

function BrowseContent() {
  const router = useRouter();
  const params = useSearchParams();
  const [filters, setFilters] = useState({
    q: params.get("q") || "",
    category: params.get("category") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    condition: params.get("condition") || "",
    location: params.get("location") || "",
    sort: params.get("sort") || "newest",
    page: params.get("page") || "1",
  });
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const queryString = params.toString();

  useEffect(() => {
    api.get("/categories?activeOnly=true", { auth: false }).then(setCategories).catch(() => {});
  }, []);

  const load = useCallback(async (qs) => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get(`/listings${qs ? "?" + qs : ""}`, { auth: false });
      setResult(data);
    } catch (err) {
      setError(err.message);
      setResult({ listings: [], pagination: null });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(() => load(queryString)); }, [queryString, load]);

  useEffect(() => {
    void Promise.resolve().then(() => setFilters({
      q: params.get("q") || "",
      category: params.get("category") || "",
      minPrice: params.get("minPrice") || "",
      maxPrice: params.get("maxPrice") || "",
      condition: params.get("condition") || "",
      location: params.get("location") || "",
      sort: params.get("sort") || "newest",
      page: params.get("page") || "1",
    }));
  }, [params]);

  function apply(e) {
    e?.preventDefault();
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && !(k === "sort" && v === "newest") && !(k === "page" && v === "1")) next.set(k, v);
    });
    router.push(`/listings${next.toString() ? "?" + next.toString() : ""}`);
  }

  function changePage(page) {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(page));
    router.push(`/listings?${next.toString()}`);
  }

  function reset() {
    setFilters({ q: "", category: "", minPrice: "", maxPrice: "", condition: "", location: "", sort: "newest", page: "1" });
    router.push("/listings");
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Marketplace</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Browse Listings</h1>
        <p className="mt-1 text-sm text-slate-600">Search approved, available products with server-side filtering and sorting.</p>
      </div>

      <form onSubmit={apply} className="card-surface mb-6 p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value, page: "1" })}
              placeholder="Search by title or description..."
              className="field-input pl-9"
            />
          </div>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value, page: "1" })} className="field-input w-auto min-w-44">
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="popular">Most popular</option>
          </select>
          <button type="button" onClick={() => setShowFilters((v) => !v)} className="btn-secondary">
            <SlidersHorizontal size={16} /> Filters
          </button>
          <button type="submit" className="btn-primary">Apply</button>
        </div>

        {showFilters && (
          <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
            <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value, page: "1" })} className="field-input">
              <option value="">All categories</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <select value={filters.condition} onChange={(e) => setFilters({ ...filters, condition: e.target.value, page: "1" })} className="field-input">
              <option value="">Any condition</option>
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
            <input type="number" min="0" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value, page: "1" })} placeholder="Min price" className="field-input" />
            <input type="number" min="0" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value, page: "1" })} placeholder="Max price" className="field-input" />
            <input value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value, page: "1" })} placeholder="Location" className="field-input" />
            <button type="button" onClick={reset} className="text-left text-xs font-semibold text-brand-700 hover:underline sm:col-span-2 lg:col-span-5">Clear all filters</button>
          </div>
        )}
      </form>

      {result?.pagination && !loading && (
        <p className="mb-4 text-sm text-slate-500">
          {result.pagination.total} listing{result.pagination.total === 1 ? "" : "s"} found
        </p>
      )}
      {error && <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <ListingCardSkeleton key={i} />)}</div>
      ) : result?.listings?.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {result.listings.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
          <Pagination pagination={result.pagination} onPage={changePage} />
        </>
      ) : (
        <EmptyState icon={PackageSearch} title="No listings match your search" description="Try broadening your filters or searching a different keyword." action={<button onClick={reset} className="btn-secondary">Reset filters</button>} />
      )}
    </main>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-12"><Skeleton className="h-96" /></div>}><BrowseContent /></Suspense>;
}
