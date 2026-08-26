import Link from "next/link";
import { DEMO_TRANSACTION, money } from "@/lib/demo/transaction";

/** Thin transaction feed → Split This (demo Act 1 entry). */
export function RecentTxnSplitEntry() {
  return (
    <section className="border-b border-sofi-border bg-white">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sofi-blue">
              Checking · recent
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-sofi-ink">
              Split a purchase
            </h2>
          </div>
          <Link
            href="/split"
            className="text-sm font-semibold text-sofi-blue hover:underline"
          >
            Open Split Tracker →
          </Link>
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-sofi-border bg-[#f3fbfe] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-semibold text-sofi-ink">
              {DEMO_TRANSACTION.merchant}
            </p>
            <p className="mt-0.5 text-xs text-sofi-muted">
              Today · {money(DEMO_TRANSACTION.totalCents)} · receipt ready
            </p>
          </div>
          <Link
            href="/split/create"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-sofi-blue px-6 text-sm font-semibold text-white hover:bg-sofi-blue-dark"
          >
            Split This
          </Link>
        </div>
      </div>
    </section>
  );
}
