import Link from "next/link";
import { BadgeCheck, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export const metadata = { title: "About Us — Bechedaw.com" };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Our story</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">About Bechedaw.com</h1>
      <p className="mt-5 text-lg leading-8 text-slate-600">
        Bechedaw.com is a community buy &amp; sell marketplace built to make second-hand trading trustworthy, local, and straightforward. We connect buyers and verified sellers so quality pre-loved items stay in circulation instead of going to waste.
      </p>
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {[
          { icon: BadgeCheck, title: "Verified community", text: "Sellers apply with business details and supporting documents, and admins review every application before listings go live." },
          { icon: ShieldCheck, title: "Moderation first", text: "Every submitted listing is reviewed by our team before it becomes publicly visible or purchasable." },
          { icon: HeartHandshake, title: "Local connections", text: "Location-aware listings help neighbors find great deals close to home and arrange safe handovers." },
          { icon: Sparkles, title: "Smarter discovery", text: "Bechedaw Assistant uses real platform listings to help shoppers find what they need without invented results." },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-surface p-6">
              <Icon size={24} className="text-brand-700" />
              <h2 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-12 rounded-3xl bg-brand-900 p-8 text-white">
        <h2 className="text-2xl font-bold">Ready to join the community?</h2>
        <p className="mt-2 text-sm text-brand-100/85">Buy something useful or give your pre-loved items a new home.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/listings" className="rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold hover:bg-brand-600">Browse Listings</Link>
          <Link href="/become-a-seller" className="rounded-xl border border-white/30 px-5 py-3 text-sm font-bold hover:bg-white/10">Become a Seller</Link>
        </div>
      </div>
    </main>
  );
}
