"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";
import { api } from "@/lib/api-client";
import { formatPrice } from "@/lib/api-client";

const SUGGESTIONS = [
  "I need a used iPhone under 30000 in Dhaka",
  "Show furniture under 10000",
  "How do I become a seller?",
];

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! I'm Bechedaw Assistant. Describe what you need and I'll find real listings on Bechedaw.com." },
  ]);

  async function send(text) {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setBusy(true);
    try {
      const data = await api.post("/ai/chat", { message }, { auth: false });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply, listings: data.listings || [], notice: data.notice },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "I'm having trouble connecting right now. Please try again in a moment.", error: true },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-5 left-5 z-[70]">
      {open ? (
        <div className="flex h-[min(600px,80vh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in-up">
          <div className="flex items-center justify-between bg-brand-800 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-white/15 p-1.5"><Sparkles size={17} /></span>
              <div>
                <p className="text-sm font-bold">Bechedaw Assistant</p>
                <p className="text-[11px] text-brand-100/80">Grounded in real listings</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg p-1 hover:bg-white/15"><X size={18} /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3.5">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${m.role === "user" ? "bg-brand-700 text-white" : "border border-slate-200 bg-white text-slate-800"}`}>
                  <p>{m.text}</p>
                  {m.listings?.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                      {m.listings.slice(0, 3).map((l) => (
                        <Link key={l.id} href={`/listings/${l.id}`} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-2 hover:border-brand-300">
                          {l.image ? <img src={l.image} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <div className="h-10 w-10 rounded-lg bg-slate-100" />}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-slate-900">{l.title}</p>
                            <p className="text-xs font-bold text-brand-700">{formatPrice(l.price, l.currency)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.notice && <p className="mt-2 text-[11px] italic text-slate-500">{m.notice}</p>}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 size={14} className="animate-spin" /> Searching approved listings...
              </div>
            )}
            {messages.length <= 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs text-brand-800 hover:bg-brand-100">{s}</button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a product..." className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none" />
            <button type="submit" disabled={busy || !input.trim()} className="btn-primary px-3 py-2" aria-label="Send"><Send size={16} /></button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-800"
        >
          <Bot size={18} /> Bechedaw Assistant
        </button>
      )}
    </div>
  );
}
