import Link from "next/link";

export const metadata = { title: "Terms & Conditions — Bechedaw.com" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Policies</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">Terms &amp; Conditions</h1>
      <p className="mt-3 text-sm text-slate-500">Last updated: {new Date().getFullYear()}</p>
      <div className="mt-10 space-y-8 text-sm leading-7 text-slate-700">
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">1. Marketplace access</h2>
          <p className="mt-2">Accounts are available to buyers and approved sellers. Admin accounts are provisioned by Bechedaw.com only. You must provide accurate profile information and keep your credentials secure.</p>
        </section>
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">2. Seller approval &amp; listings</h2>
          <p className="mt-2">Sellers must submit an application and receive admin approval before publishing listings. All listings are moderated; items that are prohibited, misrepresented, or already sold may be rejected or removed by administrators.</p>
        </section>
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">3. Pricing &amp; payments</h2>
          <p className="mt-2">Every order price is derived from the approved listing stored in our database and verified against your Stripe Checkout session on the backend. Frontend-supplied prices are never trusted. Cancelling checkout keeps your account session active and you may retry payment from your order page.</p>
        </section>
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">4. Delivery &amp; reviews</h2>
          <p className="mt-2">Sellers and admins update order status through delivery. Buyers may submit one honest 1–5 star review per paid, delivered order. Abusive or fraudulent content may be removed by moderators.</p>
        </section>
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">5. Contact</h2>
          <p className="mt-2">Questions about these terms can be sent through our <Link href="/contact" className="font-semibold text-brand-700 underline">contact page</Link>.</p>
        </section>
      </div>
    </main>
  );
}
