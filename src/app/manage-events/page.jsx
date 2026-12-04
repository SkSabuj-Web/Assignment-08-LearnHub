"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function ManageEventsPage() {
  const { data: session } = authClient.useSession();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadEvents() {
    try {
      const result = await authClient.token();
      const token = result?.data?.token;
      if (!token) throw new Error("Please login first.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/my-events`,
        { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load events.");
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (session) loadEvents();
    else setLoading(false);
  }, [session]);

  async function deleteEvent(id) {
    if (!confirm("Are you sure you want to delete this event?")) return;

    try {
      const result = await authClient.token();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${result?.data?.token}` },
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Delete failed.");
      setEvents((current) => current.filter((event) => event._id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  if (!session) return <main className="min-h-screen bg-slate-950 p-10 text-white">Please <Link href="/login" className="text-cyan-400">login</Link> to manage your events.</main>;

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Manage My Events</h1>
          <Link href="/create-event" className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950">Create Event</Link>
        </div>

        {loading && <p>Loading events...</p>}
        {error && <p className="mb-4 text-red-400">{error}</p>}
        {!loading && events.length === 0 && <p className="rounded-xl bg-slate-900 p-6">You have not created any events yet.</p>}

        <div className="grid gap-5 md:grid-cols-2">
          {events.map((event) => (
            <article key={event._id} className="rounded-xl bg-slate-900 p-5">
              <h2 className="mb-2 text-xl font-bold">{event.title}</h2>
              <p className="mb-4 text-slate-400">{event.location}</p>
              <div className="flex gap-3">
                <Link href={`/manage-events/${event._id}/edit`} className="rounded-lg bg-cyan-600 px-4 py-2">Edit</Link>
                <button onClick={() => deleteEvent(event._id)} className="rounded-lg bg-red-600 px-4 py-2">Delete</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
