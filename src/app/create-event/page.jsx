"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function CreateEventPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const event = {
      title: form.get("title"),
      description: form.get("description"),
      type: form.get("type"),
      image: form.get("image"),
      location: form.get("location"),
      date: form.get("date"),
    };

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult?.data?.token;

      if (!token) throw new Error("Please login again.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(event),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Could not create event.");

      router.push("/upcoming-events");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-center text-white">
        <h1 className="text-3xl font-bold">Login Required</h1>
        <a href="/login" className="mt-5 inline-block text-cyan-400">Go to Login</a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-slate-900 p-8">
        <h1 className="text-3xl font-bold">Create an Event</h1>

        <input name="title" required placeholder="Event title" className="w-full rounded-lg bg-slate-800 p-3" />
        <textarea name="description" required placeholder="Event description" rows={4} className="w-full rounded-lg bg-slate-800 p-3" />

        <select name="type" required className="w-full rounded-lg bg-slate-800 p-3">
          <option value="">Select event type</option>
          <option>Education</option>
          <option>Health</option>
          <option>Environment</option>
          <option>Community</option>
          <option>Social Work</option>
        </select>

        <input name="image" type="url" required placeholder="Image URL" className="w-full rounded-lg bg-slate-800 p-3" />
        <input name="location" required placeholder="Event location" className="w-full rounded-lg bg-slate-800 p-3" />
        <input name="date" type="datetime-local" required min={new Date().toISOString().slice(0, 16)} className="w-full rounded-lg bg-slate-800 p-3" />

        {error && <p className="text-red-400">{error}</p>}

        <button disabled={loading} className="w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950 disabled:opacity-50">
          {loading ? "Creating..." : "Create Event"}
        </button>
      </form>
    </main>
  );
}
