"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { useToast } from "@/components/ui/Primitives";

function XIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");
  const toast = useToast();

  function subscribe(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("Please enter a valid email address.", "error");
      return;
    }
    toast("Thanks for subscribing to Bechedaw updates!", "success");
    setEmail("");
  }

  return (
    <footer className="mt-20 border-t border-slate-200 bg-brand-900 text-slate-200">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-lg font-black">B</span>
            <span className="text-lg font-extrabold">Bechedaw<span className="text-brand-200">.com</span></span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-brand-100/80">
            A community buy &amp; sell marketplace where neighbors give quality pre-loved items a second life. Verified sellers, moderated listings, and secure payments.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="Bechedaw on X" className="rounded-lg bg-white/10 p-2.5 text-white transition hover:bg-white/20"><XIcon /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Bechedaw on Facebook" className="rounded-lg bg-white/10 p-2.5 text-white transition hover:bg-white/20">f</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Bechedaw on Instagram" className="rounded-lg bg-white/10 p-2.5 text-white transition hover:bg-white/20">◎</a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Quick Navigation</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-100/80">
            <li><Link href="/listings" className="hover:text-white">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/become-a-seller" className="hover:text-white">Become a Seller</Link></li>
            <li><Link href="/dashboard/user/wishlist" className="hover:text-white">My Wishlist</Link></li>
            <li><Link href="/login" className="hover:text-white">Login / Register</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-brand-100/80">
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
          </ul>
          <div className="mt-6 space-y-2 text-xs text-brand-100/70">
            <p className="flex items-center gap-2"><MapPin size={14} /> Dhaka, Bangladesh</p>
            <p className="flex items-center gap-2"><Phone size={14} /> +880 1700-000000</p>
            <p className="flex items-center gap-2"><Mail size={14} /> support@bechedaw.com</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold tracking-wide text-white uppercase">Community Deals</h3>
          <p className="mt-4 text-sm text-brand-100/80">Get fresh listings and Sell Safely tips in your inbox.</p>
          <form onSubmit={subscribe} className="mt-4 flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white placeholder:text-brand-200/60 focus:border-brand-300 focus:outline-none"
            />
            <button type="submit" className="shrink-0 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-200/70">
        © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
      </div>
    </footer>
  );
}
