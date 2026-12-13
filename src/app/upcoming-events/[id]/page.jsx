"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function EventDetailsPage() {
  const { id } = useParams();
  const { data: session } = authClient.useSession();

  const [event, setEvent] = useState(null);
  const [joined, setJoined] = useState(false);
  const [requiresPremium, setRequiresPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}`,
          { cache: "no-store" }
        );

        if (!response.ok) throw new Error("Event not found.");

        setEvent(await response.json());
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) loadEvent();
  }, [id]);

  useEffect(() => {
    async function checkJoinStatus() {
      try {
        const result = await authClient.token();
        const token = result?.data?.token;

        if (!token) return;

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/joined-events`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) return;

        const events = await response.json();

        const hasJoined = events.some(
          (item) => String(item.eventId) === String(id)
        );

        setJoined(hasJoined);
      } catch (error) {
        console.error("Join status check failed:", error);
      }
    }

    if (id && session) {
      checkJoinStatus();
    } else {
      setJoined(false);
    }
  }, [id, session]);

  async function joinEvent() {
    setJoining(true);
    setMessage("");
    setRequiresPremium(false);

    try {
      const result = await authClient.token();
      const token = result?.data?.token;

      if (!token) throw new Error("Please login again.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/events/${id}/join`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 409) {
        setJoined(true);
        setMessage(data.message);
        return;
      }

      if (response.status === 403) {
        setRequiresPremium(true);
        throw new Error(
          data.message || "Premium membership required to join events."
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Could not join event.");
      }

      setJoined(true);
      setMessage(data.message || "You joined this event successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setJoining(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading event...
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        <h1 className="text-3xl font-bold">Event Not Found</h1>
        <Link
          href="/upcoming-events"
          className="mt-5 inline-block text-cyan-400"
        >
          Back to Events
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <article className="mx-auto max-w-3xl rounded-2xl bg-slate-900 p-8">
        {event.image && (
          <img
            src={event.image}
            alt={event.title}
            className="mb-6 h-72 w-full rounded-xl object-cover"
          />
        )}

        <p className="mb-2 text-cyan-400">{event.type}</p>

        <h1 className="mb-5 text-4xl font-bold">{event.title}</h1>

        <p className="mb-6 leading-7 text-slate-300">
          {event.description}
        </p>

        <p className="mb-2">Location: {event.location}</p>

        <p className="mb-6">
          Date: {new Date(event.date).toLocaleString()}
        </p>

        {!session ? (
          <Link
            href="/login"
            className="inline-block rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950"
          >
            Login to Join This Event
          </Link>
        ) : (
          <button
            onClick={joinEvent}
            disabled={joining || joined}
            className="rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-50"
          >
            {joined
              ? "Already Joined"
              : joining
                ? "Joining..."
                : "Join This Event"}
          </button>
        )}

        {message && (
          <div className="mt-4 space-y-3">
            <p className={requiresPremium ? "text-amber-300" : "text-cyan-300"}>
              {message}
            </p>
            {requiresPremium && (
              <Link
                href="/dashboard/premium"
                className="inline-block rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
              >
                Upgrade to Premium
              </Link>
            )}
          </div>
        )}
      </article>
    </main>
  );
}
