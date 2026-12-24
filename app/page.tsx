import Link from "next/link";
import { db } from "@/lib/db";

/*
 * Landing page — elegant marketing intro (architecture.md step 1:
 * "User lands on marketing page → clicks Enter Virtual Tour").
 * Residences are read directly from Postgres via Prisma (Server Component).
 */

export const dynamic = "force-dynamic";

type Residence = {
  slug: string;
  name: string;
  tagline: string;
  size: number;
  bedrooms: number;
  maxGuests: number;
  pricePerNight: number;
};

async function getResidences(): Promise<Residence[]> {
  try {
    const apartments = await db.apartment.findMany({
      orderBy: { pricePerNight: "desc" },
      select: {
        slug: true,
        name: true,
        tagline: true,
        size: true,
        bedrooms: true,
        maxGuests: true,
        pricePerNight: true,
      },
    });
    return apartments;
  } catch {
    // Database not reachable yet — the page still renders gracefully.
    return [];
  }
}

export default async function Home() {
  const residences = await getResidences();

  return (
    <div className="min-h-dvh bg-[#0b2e2b] text-[#f7f7f7]">
      {/* ---------------- nav ---------------- */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-[#0b2e2b]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <span className="text-[12px] font-medium uppercase tracking-[0.42em] text-[#c9a86c]">
            Monaco
          </span>
          <nav className="hidden items-center gap-9 text-[11px] uppercase tracking-[0.2em] text-[#b8c0b6] md:flex">
            <a href="#residences" className="transition-colors hover:text-[#f7f7f7]">
              Residences
            </a>
            <a href="#experience" className="transition-colors hover:text-[#f7f7f7]">
              The Experience
            </a>
          </nav>
          <Link
            href="/tour"
            className="rounded-full border border-[#c9a86c]/60 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#e2cf9f] transition-all duration-300 hover:bg-[#c9a86c]/10 hover:tracking-[0.22em]"
          >
            Enter Virtual Tour
          </Link>
        </div>
      </header>

      {/* ---------------- hero ---------------- */}
      <section className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 40% at 50% 30%, rgba(201,168,108,0.12) 0%, rgba(11,46,43,0) 70%)",
          }}
        />
        <p className="animate-fade-up text-[11px] uppercase tracking-[0.5em] text-[#b8c0b6]">
          Monaco · Côte d&apos;Azur
        </p>
        <div className="hairline-gold my-8 h-px w-48" />
        <h1 className="animate-fade-up text-balance max-w-3xl font-display text-5xl font-normal leading-[1.12] md:text-7xl">
          The Art of
          <br />
          Coastal Living
        </h1>
        <p className="animate-fade-up mt-7 max-w-xl text-[15px] font-light leading-relaxed text-[#b8c0b6]">
          A private sanctuary above the Mediterranean. Walk the estate in our
          guided three-dimensional tour — from the grand lobby to the infinity
          pool — and step inside each residence before you ever arrive.
        </p>
        <div className="animate-fade-up mt-11 flex flex-col items-center gap-4 sm:flex-row">
          <Link
            href="/tour"
            className="rounded-full bg-[#75846d] px-10 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#65735e]"
          >
            Begin the Virtual Tour
          </Link>
          <a
            href="#residences"
            className="rounded-full border border-white/15 px-10 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-[#f7f7f7] transition-colors duration-300 hover:border-[#c9a86c]/60 hover:text-[#e2cf9f]"
          >
            Explore Residences
          </a>
        </div>
        <p className="absolute bottom-8 text-[10px] uppercase tracking-[0.3em] text-[#b8c0b6]/50">
          Guided walkthrough · Real-time availability
        </p>
      </section>

      {/* ---------------- residences ---------------- */}
      <section id="residences" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-28 md:py-36">
        <div className="mb-14 text-center">
          <p className="text-[11px] uppercase tracking-[0.4em] text-[#c9a86c]">
            The Residences
          </p>
          <h2 className="mt-4 font-display text-4xl font-normal md:text-5xl">
            Four ways to belong
          </h2>
          <div className="hairline-gold mx-auto mt-7 h-px w-32" />
        </div>

        {residences.length === 0 ? (
          <p className="text-center text-sm font-light text-[#b8c0b6]">
            Residences will appear once the database is seeded.
          </p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {residences.map((r) => (
              <article
                key={r.slug}
                className="group relative overflow-hidden rounded-2xl border border-white/8 bg-white/[0.03] p-8 transition-colors duration-300 hover:border-[#c9a86c]/35"
              >
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#c9a86c]">
                  {r.bedrooms} bed · {r.size} m² · up to {r.maxGuests} guests
                </p>
                <h3 className="mt-3 font-display text-2xl font-normal tracking-wide">
                  {r.name}
                </h3>
                <p className="mt-3 text-[14px] font-light leading-relaxed text-[#b8c0b6]">
                  {r.tagline}
                </p>
                <div className="mt-8 flex items-end justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#b8c0b6]/70">
                      From
                    </span>
                    <p className="mt-1 text-xl font-medium tracking-wide text-[#e2cf9f]">
                      €{r.pricePerNight}
                      <span className="text-[12px] font-light text-[#b8c0b6]"> / night</span>
                    </p>
                  </div>
                  <Link
                    href={`/tour?apartment=${r.slug}`}
                    className="text-[11px] uppercase tracking-[0.2em] text-[#c9a86c] transition-colors group-hover:text-[#e2cf9f]"
                  >
                    View in tour →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------------- experience ---------------- */}
      <section id="experience" className="border-y border-white/5 bg-black/20 px-6 py-28 md:py-36">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <p className="text-[11px] uppercase tracking-[0.4em] text-[#c9a86c]">
              The Experience
            </p>
            <h2 className="mt-4 font-display text-4xl font-normal md:text-5xl">
              Guided. Immersive. Real.
            </h2>
            <div className="hairline-gold mx-auto mt-7 h-px w-32" />
          </div>
          <div className="grid gap-12 md:grid-cols-3">
            {[
              {
                n: "01",
                t: "Take the Guided Tour",
                d: "Follow curated viewpoints of the estate — the plaza, the pool, the promenade — in slow, cinematic transitions.",
              },
              {
                n: "02",
                t: "Step Inside a Residence",
                d: "Gold markers mark each residence. Approach one and its details, amenities and live availability open beside the scene.",
              },
              {
                n: "03",
                t: "Request Your Stay",
                d: "Choose your dates on the live calendar, leave your name, and our concierge confirms personally within 24 hours.",
              },
            ].map((f) => (
              <div key={f.n} className="text-center md:text-left">
                <p className="font-display text-lg text-[#c9a86c]">{f.n}</p>
                <h3 className="mt-3 text-lg font-medium tracking-wide">
                  {f.t}
                </h3>
                <p className="mt-3 text-[14px] font-light leading-relaxed text-[#b8c0b6]">
                  {f.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- closing CTA ---------------- */}
      <section className="relative overflow-hidden px-6 py-28 text-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(45% 45% at 50% 60%, rgba(201,168,108,0.09) 0%, rgba(11,46,43,0) 75%)",
          }}
        />
        <h2 className="font-display text-4xl font-normal md:text-5xl">
          Reserve your stay
        </h2>
        <p className="mx-auto mt-4 max-w-md text-[15px] font-light text-[#b8c0b6]">
          The estate is best understood on foot — even a virtual one.
        </p>
        <Link
          href="/tour"
          className="mt-10 inline-block rounded-full bg-[#75846d] px-10 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#65735e]"
        >
          Enter Virtual Tour
        </Link>
      </section>

      {/* ---------------- footer ---------------- */}
      <footer className="border-t border-white/5 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-[10px] uppercase tracking-[0.24em] text-[#b8c0b6]/50 md:flex-row">
          <span>Monaco — Private Coastal Sanctuary</span>
          <span>© 2026 Monaco Resort</span>
        </div>
      </footer>
    </div>
  );
}
