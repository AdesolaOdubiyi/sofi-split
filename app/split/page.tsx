import Link from "next/link";

export default function SplitHubPage() {
  return (
    <section className="mx-auto max-w-[800px] px-4 py-12 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-tight text-sofi-ink">SoFi Split</h1>
      <p className="mt-2 text-[16px] text-sofi-muted">
        Split, track, and settle shared expenses.
      </p>
      <p className="mt-4 rounded-xl bg-sofi-page px-4 py-3 text-[14px] text-sofi-muted">
        Chosen UI: <strong className="text-sofi-ink">Financial Dashboard</strong>{" "}
        mockups (static · no backend).
      </p>

      <div className="mt-8 space-y-3">
        <Link
          href="/option-a"
          className="block rounded-2xl border border-sofi-border bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <p className="text-[16px] font-bold text-sofi-ink">Split Tracker</p>
          <p className="mt-1 text-[14px] text-sofi-muted">
            Balances, ledger, create / review / detail flows.
          </p>
          <p className="mt-2 text-[14px] font-semibold text-sofi-link">/option-a →</p>
        </Link>

        <Link
          href="/option-a/grow"
          className="block rounded-2xl border border-sofi-border bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <p className="text-[16px] font-bold text-sofi-ink">
            After you get paid · Grow
          </p>
          <p className="mt-1 text-[14px] text-sofi-muted">
            Route reimbursement to Checking, Savings Vault, Invest, or Crypto.
          </p>
          <p className="mt-2 text-[14px] font-semibold text-sofi-link">
            /option-a/grow →
          </p>
        </Link>

        <Link
          href="/option-a/external-pay"
          className="block rounded-2xl border border-sofi-border bg-white px-5 py-4 shadow-sm transition-shadow hover:shadow-md"
        >
          <p className="text-[16px] font-bold text-sofi-ink">
            External pay link (non-SoFi)
          </p>
          <p className="mt-1 text-[14px] text-sofi-muted">
            Shareable request page + soft “Create SoFi account” CTA.
          </p>
          <p className="mt-2 text-[14px] font-semibold text-sofi-link">
            /option-a/external-pay →
          </p>
        </Link>
      </div>
    </section>
  );
}
