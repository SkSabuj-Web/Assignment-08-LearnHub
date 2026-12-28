"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Bot, CheckCircle2, CreditCard, MessageSquareQuote,
  PackageSearch, Search, ShieldCheck, Sparkles, Store, Tags,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { EmptyState, Skeleton } from "@/components/ui/Primitives";
import ListingCard, { ListingCardSkeleton } from "@/components/listings/ListingCard";

const steps = [
  { icon: CheckCircle2, title: "Create an account", description: "Register as a buyer or apply to become a verified seller in minutes." },
  { icon: PackageSearch, title: "Browse or list a product", description: "Search approved listings or post your own item with photos and details." },
  { icon: CreditCard, title: "Complete a secure transaction", description: "Pay with Stripe Checkout using the live listing price verified by our backend." },
  { icon: MessageSquareQuote, title: "Receive & review", description: "Confirm delivery and leave an honest review to strengthen the community." },
];

const reasons = [
  { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller account and listing is reviewed by our moderation team." },
  { icon: ShieldCheck, title: "Moderated Listings", text: "Only approved, available listings appear in public search results." },
  { icon: CreditCard, title: "Secure Payments", text: "Server-verified Stripe Checkout with database-derived pricing." },
  { icon: MessageSquareQuote, title: "Community Reviews", text: "Reviews come only from completed, delivered orders." },
  { icon: Bot, title: "AI Shopping Assistant", text: "Ask Bechedaw Assistant to find real listings that match your needs." },
];

export default function HomePage() {
  const [featured, setFeatured] = useState(null);
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    api.get("/listings/featured?limit=8", { auth: false })
      .then((data) => setFeatured(data || []))
      .catch(() => setFeatured([]));
    api.get("/categories?activeOnly=true", { auth: false })
      .then((data) => setCategories(data || []))
      .catch(() => setCategories([]));
  }, []);

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-gold-500/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-100">
              <Sparkles size={14} /> Community buy &amp; sell, done right
            </span>
            <h1 className="mt-6 text-4xl leading-[1.12] font-extrabold tracking-tight md:text-6xl">
              Give great things a <span className="text-brand-200">second life.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-brand-100/85 md:text-lg">
              Buy and sell pre-loved electronics, furniture, books, and more with neighbors on Bechedaw.com. Verified sellers, honest reviews, and secure checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/become-a-seller" className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-brand-600">
                Start Selling <ArrowRight size={17} />
              </Link>
              <Link href="/listings" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">
                <Search size={17} /> Explore Listings
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-xs text-brand-100/80">
              <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-brand-200" /> Moderated marketplace</span>
              <span className="flex items-center gap-2"><CreditCard size={16} className="text-brand-200" /> Stripe-secured checkout</span>
              <span className="flex items-center gap-2"><Bot size={16} className="text-brand-200" /> AI shopping assistant</span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-4 shadow-2xl backdrop-blur">
              <div className="grid grid-cols-2 gap-3">
                {(featured?.length ? featured.slice(0, 4) : [1, 2, 3, 4]).map((item, i) =>
                  typeof item === "number" ? (
                    <Skeleton key={i} className="aspect-[4/3] rounded-2xl bg-white/15" />
                  ) : (
                    <Link key={item._id} href={`/listings/${item._id}`} className="group overflow-hidden rounded-2xl bg-white/95 text-slate-900">
                      <div className="aspect-[4/3] overflow-hidden">
                        <img src={item.images?.[0]} alt={item.title} className="h-full w-full object-cover transition group-hover:scale-105" />
                      </div>
                      <div className="p-2.5">
                        <p className="truncate text-xs font-bold">{item.title}</p>
                        <p className="text-xs font-extrabold text-brand-700">{item.price.toLocaleString()}</p>
                      </div>
                    </Link>
                  )
                )}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-800/80 px-4 py-3 text-xs">
                <span className="flex items-center gap-2 font-semibold"><Tags size={15} className="text-brand-200" /> Fresh finds from your community</span>
                <Link href="/listings" className="font-bold text-brand-200 hover:text-white">Browse all →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Handpicked &amp; approved</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Featured Listings</h2>
            <p className="mt-2 text-sm text-slate-600">Real products currently available on Bechedaw.com.</p>
          </div>
          <Link href="/listings" className="text-sm font-bold text-brand-700 hover:text-brand-800">View all listings <ArrowRight size={15} className="inline" /></Link>
        </div>
        {featured === null ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <ListingCardSkeleton key={i} />)}</div>
        ) : featured.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((l) => <ListingCard key={l._id} listing={l} />)}
          </div>
        ) : (
          <EmptyState icon={PackageSearch} title="No featured listings yet" description="Once approved sellers publish featured items, they will appear here." action={<Link href="/listings" className="btn-primary">Browse Listings</Link>} />
        )}
      </section>

      {/* Popular Categories */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Explore by category</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Popular Categories</h2>
          </div>
          {categories === null ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
          ) : categories.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/listings?category=${cat._id}`}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-400 hover:shadow-md"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                    {cat.image ? <img src={cat.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center font-bold text-brand-700">{cat.name[0]}</div>}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">{cat.name}</h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{cat.description || "Explore approved listings in this category."}</p>
                  </div>
                  <ArrowRight size={16} className="ml-auto shrink-0 text-brand-700" />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={Tags} title="Categories coming soon" description="Admin-created categories will appear here." />
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Simple &amp; transparent</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">How It Works</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="card-surface p-6">
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-brand-50 p-3 text-brand-700"><Icon size={22} /></span>
                  <span className="text-3xl font-black text-slate-100">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Bechedaw */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Built for trust</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">Why Choose Bechedaw?</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Community marketplaces work when trust is built into every step. From seller approval to order delivery, Bechedaw.com keeps transactions transparent and safe.
            </p>
            <Link href="/become-a-seller" className="btn-primary mt-6"><Store size={16} /> Start Selling Today</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map((r) => {
              const Icon = r.icon;
              return (
                <div key={r.title} className="rounded-2xl border border-slate-200 bg-canvas p-5">
                  <Icon size={21} className="text-brand-700" />
                  <h3 className="mt-3 text-sm font-bold text-slate-900">{r.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600">{r.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selling CTA */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-800 px-8 py-12 text-white md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold">Turn what you no longer need into someone else&apos;s find.</h2>
            <p className="mt-3 max-w-xl text-sm text-brand-100/85">Apply to sell, list your items with photos, and reach buyers across your community.</p>
          </div>
          <Link href="/become-a-seller" className="shrink-0 rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-bold hover:bg-brand-600">Become a Seller <ArrowRight size={16} className="inline" /></Link>
        </div>
      </section>
    </main>
  );
}
