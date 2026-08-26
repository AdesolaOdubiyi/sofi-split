import Link from "next/link";

export default function SplitHubPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-12 lg:px-10">
      <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted">
        SoFi Split
      </p>
      <h1 className="font-serif text-4xl text-ink">Split</h1>
      <p className="mt-2 text-sm text-muted">
        Split, track, and settle shared expenses.
      </p>
      <p className="mt-6 border-l-2 border-accent bg-accent-soft px-4 py-3 text-sm text-accent-deep">
        Dashboard mockups use ChainLog UI language with SoFi brand colors —
        static only, no backend.
      </p>

      <div className="mt-10">
        {[
          {
            href: "/option-a",
            title: "Split Tracker",
            blurb: "Balances, ledger, create / review / detail.",
          },
          {
            href: "/option-a/grow",
            title: "After you get paid · Grow",
            blurb: "Route reimbursement to Checking, Vault, Invest, or Crypto.",
          },
          {
            href: "/option-a/external-pay",
            title: "External pay link",
            blurb: "Non-SoFi request page + soft signup CTA.",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block border-b border-line py-3.5 transition-colors hover:bg-accent-soft/40"
          >
            <p className="text-sm font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-sm text-muted">{item.blurb}</p>
            <p className="mt-2 text-xs font-medium uppercase tracking-wide text-accent">
              {item.href} →
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
