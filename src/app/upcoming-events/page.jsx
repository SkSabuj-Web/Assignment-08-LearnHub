import Link from "next/link";

async function getEvents() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events`,
      { cache: "no-store" }
    );

    if (!response.ok) return [];
    return await response.json();
  } catch {
    return [];
  }
}

export default async function UpcomingEventsPage() {
  const events = await getEvents();

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-3 text-4xl font-bold">Upcoming Events</h1>
        <p className="mb-10 text-slate-400">Explore events and be part of something meaningful.</p>

        {events.length === 0 ? (
          <p className="rounded-xl bg-slate-900 p-8 text-slate-300">
            No upcoming events available right now.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article key={event._id} className="rounded-xl bg-slate-900 p-5">
                {event.image && (
                  <img src={event.image} alt={event.title} className="mb-4 h-48 w-full rounded-lg object-cover" />
                )}
                <h2 className="mb-2 text-xl font-semibold">{event.title}</h2>
                <p className="mb-3 text-slate-400">{event.description}</p>
                <p className="text-sm text-slate-300">{event.location}</p>
                <p className="mb-4 text-sm text-slate-300">
                  {new Date(event.date).toLocaleDateString()}
                </p>
                <Link href={`/upcoming-events/${event._id}`} className="text-cyan-400 hover:underline">
                  View Details ?
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
