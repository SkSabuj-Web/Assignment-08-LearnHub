"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

function formatDate(date) {
  const d = new Date(date);
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export default function EditEventPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "",
    image: "",
    location: "",
    date: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
          { cache: "no-store" }
        );

        const event = await response.json();
        if (!response.ok) throw new Error(event.message || "Event not found.");

        setForm({
          title: event.title || "",
          description: event.description || "",
          type: event.type || "",
          image: event.image || "",
          location: event.location || "",
          date: event.date ? formatDate(event.date) : "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadEvent();
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult?.data?.token;
      if (!token) throw new Error("Please login again.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Update failed.");

      router.push("/manage-events");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Please <Link href="/login" className="text-cyan-400">login</Link> to edit events.
      </main>
    );
  }

  if (loading) {
    return <main className="min-h-screen bg-slate-950 p-10 text-white">Loading event...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-slate-900 p-8">
        <h1 className="text-3xl font-bold">Edit Event</h1>

        <input name="title" value={form.title} onChange={handleChange} required placeholder="Event title" className="w-full rounded-lg bg-slate-800 p-3" />

        <textarea name="description" value={form.description} onChange={handleChange} required rows={4} placeholder="Description" className="w-full rounded-lg bg-slate-800 p-3" />

        <select name="type" value={form.type} onChange={handleChange} required className="w-full rounded-lg bg-slate-800 p-3">
          <option value="">Select event type</option>
          <option>Education</option>
          <option>Health</option>
          <option>Environment</option>
          <option>Community</option>
          <option>Social Work</option>
        </select>

        <input name="image" type="url" value={form.image} onChange={handleChange} required placeholder="Image URL" className="w-full rounded-lg bg-slate-800 p-3" />

        <input name="location" value={form.location} onChange={handleChange} required placeholder="Location" className="w-full rounded-lg bg-slate-800 p-3" />

        <input name="date" type="datetime-local" value={form.date} onChange={handleChange} required min={new Date().toISOString().slice(0, 16)} className="w-full rounded-lg bg-slate-800 p-3" />

        {error && <p className="text-red-400">{error}</p>}

        <button disabled={saving} className="w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950 disabled:opacity-50">
          {saving ? "Updating..." : "Update Event"}
        </button>
      </form>
    </main>
  );
}
