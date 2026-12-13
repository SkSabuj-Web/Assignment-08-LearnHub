"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function JoinedEventsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [eventsState, setEventsState] = useState({
    loadedFor: null,
    events: [],
    error: "",
  });

  useEffect(() => {
    if (isPending || !session?.user?.email) return;

    let cancelled = false;
    const userEmail = session.user.email;

    async function loadJoinedEvents() {
      try {
        const result = await authClient.token();
        const token = result?.data?.token;
        if (!token) throw new Error("Please login first.");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/joined-events`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Could not load joined events.");
        if (!cancelled) {
          setEventsState({ loadedFor: userEmail, events: data, error: "" });
        }
      } catch (err) {
        if (!cancelled) {
          setEventsState({ loadedFor: userEmail, events: [], error: err.message });
        }
      }
    }

    loadJoinedEvents();
    return () => {
      cancelled = true;
    };
  }, [isPending, session]);

  const loading =
    Boolean(session?.user?.email) &&
    eventsState.loadedFor !== session?.user?.email;
  const events = eventsState.events;
  const error = eventsState.error;

  if (isPending) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading...
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Please <Link href="/login" className="text-cyan-400">login</Link> to see your joined events.
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-8 text-3xl font-bold">My Joined Events</h1>
        {loading && <p>Loading joined events...</p>}
        {error && <p className="text-red-400">{error}</p>}
        {!loading && !error && events.length === 0 && (
          <p className="rounded-xl bg-slate-900 p-6">You have not joined any events yet.</p>
        )}
        <div className="grid gap-5 md:grid-cols-2">
          {events.map((event) => (
            <article key={event._id} className="rounded-xl bg-slate-900 p-5">
              <h2 className="mb-2 text-xl font-bold">
                {event.title || event.eventTitle}
              </h2>
              <p className="text-slate-400">
                {event.location || event.eventLocation}
              </p>
              <p className="my-3 text-sm text-slate-300">
                {new Date(event.date || event.eventDate).toLocaleString()}
              </p>
              <Link href={`/upcoming-events/${event.eventId || event._id}`} className="text-cyan-400">
                View Event
              </Link>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
