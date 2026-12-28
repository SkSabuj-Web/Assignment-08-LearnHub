import Link from "next/link";
import { BadgeCheck, CheckCircle2, FileCheck2, ShieldCheck, Store } from "lucide-react";

export const metadata = { title: "Become a Seller — Bechedaw.com" };

const benefits = [
  { icon: Store, title: "Reach local buyers", text: "List to a community actively looking for quality second-hand goods." },
  { icon: BadgeCheck, title: "Verified seller badge", text: "Admin approval signals trust and helps your listings stand out." },
  { icon: ShieldCheck, title: "Secure checkout", text: "Stripe Checkout with server-verified pricing protects every transaction." },
  { icon: FileCheck2, title: "Simple dashboard", text: "Track listings, orders, revenue, and reviews from one place." },
];

export default function BecomeSellerPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <div className="rounded-3xl bg-brand-900 p-10 text-white">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-100"><Store size={14} /> Sell on Bechedaw.com</span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Turn pre-loved items into a steady side income.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-brand-100/85">
          Apply to become a verified seller, submit your listings for moderation, and connect with buyers in your community. Approval is reviewed by our admin team to keep the marketplace safe.
        </p>
        <Link href="/register?role=seller" className="mt-7 inline-flex rounded-xl bg-brand-500 px-6 py-3.5 text-sm font-bold hover:bg-brand-600">Apply as a Seller</Link>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {benefits.map((b) => {
          const Icon = b.icon;
          return (
            <div key={b.title} className="card-surface p-6">
              <Icon size={23} className="text-brand-700" />
              <h2 className="mt-4 text-base font-bold text-slate-900">{b.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{b.text}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-12 card-surface p-8">
        <h2 className="text-xl font-extrabold text-slate-900">How approval works</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            "Register with the Sell option or apply from your buyer dashboard.",
            "Add your business name, description, phone, address, and ID document.",
            "An admin reviews your application; approved sellers can publish listings immediately.",
          ].map((step, i) => (
            <li key={i} className="flex gap-3 rounded-xl bg-slate-50 p-4">
              <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-brand-700" />
              <span className="text-sm text-slate-700">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
