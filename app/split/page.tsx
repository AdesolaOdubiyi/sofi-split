import Link from "next/link";

export default function SplitHubPage() {
  return (
    <section className="mx-auto max-w-[800px] px-4 py-12 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-tight text-sofi-ink">SoFi Split</h1>
      <p className="mt-2 text-[16px] text-sofi-muted">
        Split, track, and settle shared expenses.
      </p>
      <p className="mt-4 rounded-xl bg-sofi-page px-4 py-3 text-[14px] text-sofi-muted">
        Chosen UI direction: <strong className="text-sofi-ink">Financial Dashboard</strong>.
        Static mockup only — not wired to the backend yet.
      </p>

      <Link
        href="/option-a"
        className="mt-8 block rounded-2xl border border-sofi-border bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
      >
        <p className="text-[16px] font-bold text-sofi-ink">
          Open Split Tracker mockup
        </p>
        <p className="mt-1 text-[14px] text-sofi-muted">
          Balances first, dense ledger rows, status categories — Direction A.
        </p>
        <p className="mt-2 text-[14px] font-semibold text-sofi-link">Go to /option-a →</p>
      </Link>
    </section>
  );
}
