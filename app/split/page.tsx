import Link from "next/link";

const OPTIONS = [
  {
    href: "/option-a",
    title: "Direction A · Financial Dashboard",
    blurb: "Balances first, dense ledger rows, status tabs.",
  },
  {
    href: "/option-b",
    title: "Direction B · Event-Centric",
    blurb: "Trips and dinners as cards, timeline-first detail.",
  },
  {
    href: "/option-c",
    title: "Direction C · Action-Centric",
    blurb: "Needs your attention first, then upcoming and recent.",
  },
] as const;

export default function SplitHubPage() {
  return (
    <section className="mx-auto max-w-[800px] px-4 py-12 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-tight text-sofi-ink">SoFi Split</h1>
      <p className="mt-2 text-[16px] text-sofi-muted">
        Split, track, and settle shared expenses.
      </p>
      <p className="mt-4 rounded-xl bg-sofi-page px-4 py-3 text-[14px] text-sofi-muted">
        UI mockup phase — pick a direction below. Nothing is wired to the backend yet.
      </p>

      <div className="mt-8 space-y-3">
        {OPTIONS.map((opt) => (
          <Link
            key={opt.href}
            href={opt.href}
            className="block rounded-2xl border border-sofi-border bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <p className="text-[16px] font-bold text-sofi-ink">{opt.title}</p>
            <p className="mt-1 text-[14px] text-sofi-muted">{opt.blurb}</p>
            <p className="mt-2 text-[14px] font-semibold text-sofi-link">
              Open {opt.href} →
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
