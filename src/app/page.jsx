
import Link from "next/link";
import { CalendarDays, MapPin, Users, ArrowRight, HeartHandshake } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Build Community",
    description: "Connect with people who care about making a positive difference.",
  },
  {
    icon: HeartHandshake,
    title: "Make an Impact",
    description: "Join meaningful initiatives and contribute to social development.",
  },
  {
    icon: CalendarDays,
    title: "Discover Events",
    description: "Find upcoming activities, workshops, and volunteer opportunities.",
  },
];

async function getRecentEvents() {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/events/recent`,
      { cache: "no-store" }
    );

    if (!response.ok) return [];
    return await response.json();
  } catch {
    return [];
  }
}

export default async function Home() {
  const events = await getRecentEvents();

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
          <div>
            <p className="mb-5 inline-block rounded-full border border-emerald-300/30 bg-white/10 px-4 py-2 text-sm text-emerald-100">
              Together for a better tomorrow
            </p>

            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Small Actions.
              <span className="block text-emerald-300">
                Big Social Impact.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-100">
              Discover meaningful events, meet inspiring people, and become
              part of positive change in your community.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/upcoming-events"
                className="rounded-xl bg-emerald-400 px-7 py-3.5 font-semibold text-emerald-950 transition hover:bg-emerald-300"
              >
                Explore Events <ArrowRight className="ml-2 inline" size={18} />
              </Link>

              <Link
                href="/register"
                className="rounded-xl border border-white/40 px-7 py-3.5 font-semibold transition hover:bg-white/10"
              >
                Join Our Community
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur">
            <div className="rounded-2xl bg-emerald-800/60 p-8">
              <HeartHandshake size={64} className="mb-8 text-emerald-300" />
              <h2 className="text-3xl font-bold">Be the Change</h2>
              <p className="mt-3 leading-7 text-emerald-100">
                Every volunteer, every idea, and every small contribution can
                create a better future.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/10 p-4">
                  <Users size={25} className="mb-2 text-emerald-300" />
                  <p className="font-semibold">Connect</p>
                  <p className="text-sm text-emerald-100">Meet people</p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <CalendarDays size={25} className="mb-2 text-emerald-300" />
                  <p className="font-semibold">Participate</p>
                  <p className="text-sm text-emerald-100">Join events</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-semibold text-emerald-700">DON'T MISS OUT</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">
              Upcoming Events
            </h2>
            <p className="mt-3 text-slate-600">
              Find an opportunity to participate and make a difference.
            </p>
          </div>

          <Link
            href="/upcoming-events"
            className="font-semibold text-emerald-700 hover:text-emerald-900"
          >
            View All Events <ArrowRight className="ml-1 inline" size={17} />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center">
            <CalendarDays className="mx-auto mb-4 text-emerald-700" size={42} />
            <h3 className="text-xl font-semibold">No upcoming events yet</h3>
            <p className="mt-2 text-slate-500">
              New community events will appear here soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={event.image}
                  alt={event.title}
                  className="h-52 w-full object-cover"
                />

                <div className="p-5">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                    {event.type}
                  </span>

                  <h3 className="mt-4 text-xl font-bold">{event.title}</h3>

                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {event.description}
                  </p>

                  <div className="mt-4 space-y-2 text-sm text-slate-500">
                    <p>
                      <CalendarDays className="mr-2 inline" size={16} />
                      {new Date(event.date).toLocaleDateString()}
                    </p>
                    <p>
                      <MapPin className="mr-2 inline" size={16} />
                      {event.location}
                    </p>
                  </div>

                  <Link
                    href={`/upcoming-events/${event._id}`}
                    className="mt-5 inline-block font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    View Details <ArrowRight className="ml-1 inline" size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-emerald-700">WHY JOIN US?</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">
              Be Part of Something Meaningful
            </h2>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl bg-white p-8 shadow-sm"
                >
                  <div className="mb-5 inline-flex rounded-xl bg-emerald-50 p-4 text-emerald-700">
                    <Icon size={30} />
                  </div>
                  <h3 className="text-xl font-bold">{feature.title}</h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-emerald-900 px-6 py-16 text-center text-white">
        <h2 className="text-3xl font-bold">Ready to Make a Difference?</h2>
        <p className="mx-auto mt-4 max-w-xl text-emerald-100">
          Create an account and start participating in community events today.
        </p>
        <Link
          href="/register"
          className="mt-7 inline-block rounded-xl bg-emerald-300 px-7 py-3.5 font-semibold text-emerald-950 hover:bg-emerald-200"
        >
          Get Started
        </Link>
      </section>
    </main>
  );
}
