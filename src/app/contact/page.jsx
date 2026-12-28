"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { api } from "@/lib/api-client";
import { Button, Card, Input, Textarea, useToast } from "@/components/ui/Primitives";

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/contact", form, { auth: false });
      toast("Thanks for reaching out! Our support team will reply soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-xs font-bold tracking-widest text-brand-700 uppercase">Get in touch</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
      <p className="mt-3 text-sm text-slate-600">Questions about an order, seller approval, or a listing? Send us a message.</p>
      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="text-lg font-bold">Support details</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p className="flex items-center gap-3"><MapPin size={17} className="text-brand-700" /> Dhaka, Bangladesh</p>
              <p className="flex items-center gap-3"><Phone size={17} className="text-brand-700" /> +880 1700-000000</p>
              <p className="flex items-center gap-3"><Mail size={17} className="text-brand-700" /> support@bechedaw.com</p>
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="text-lg font-bold">Support hours</h2>
            <p className="mt-2 text-sm text-slate-600">Saturday – Thursday, 9:00 AM – 6:00 PM</p>
          </Card>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <Input label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <Textarea label="Message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <Button type="submit" disabled={sending}><Send size={16} /> {sending ? "Sending..." : "Send Message"}</Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
