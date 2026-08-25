import Link from "next/link";
import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, SUMMARY } from "@/lib/mockups/data";

const BASE = "/option-c";

export default function OptionCHome() {
  const attention = MOCK_SPLITS.filter((s) => s.needsAction);
  const upcoming = MOCK_SPLITS.filter(
    (s) => s.category === "scheduled" && !s.needsAction,
  );
  const open = MOCK_SPLITS.filter(
    (s) =>
      (s.category === "owedToYou" || s.category === "youOwe") && !s.needsAction,
  );
  const recent = MOCK_SPLITS.filter(
    (s) => s.category === "settled" || s.category === "cancelledOrDisputed",
  );

  return (
    <MockupShell direction="c">
      <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={BASE} />

        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              SoFi Split
            </p>
            <h1 className="mt-1 text-[32px] font-bold tracking-tight">Do this next</h1>
            <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">
              {SUMMARY.actionCount} item{SUMMARY.actionCount === 1 ? "" : "s"} need your attention
            </p>
          </div>
          <PrimaryButton href={`${BASE}/create`}>Create Split</PrimaryButton>
        </div>

        {/* Needs attention */}
        <section className="mb-8">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[var(--color-warning)]">
            Needs your attention
          </h2>
          <div className="space-y-3">
            {attention.map((split) => (
              <Link
                key={split.id}
                href={
                  split.isFuture
                    ? `${BASE}/accept-future`
                    : `${BASE}/review`
                }
                className="block rounded-[16px] border-l-4 border-l-[var(--color-warning)] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[17px] font-bold">{split.title}</p>
                    <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                      {split.actionLabel}
                      {split.dueDate ? ` · Due ${split.dueDate}` : ""}
                    </p>
                  </div>
                  <Money
                    cents={split.youOweCents || split.owedToYouCents}
                    className="text-[20px] font-bold"
                  />
                </div>
                <p className="mt-3 text-[14px] font-semibold text-[var(--color-link)]">
                  {split.actionLabel} →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Upcoming scheduled */}
        <section className="mb-8">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Coming up
          </h2>
          <div className="space-y-2">
            {upcoming.map((split) => (
              <Link
                key={split.id}
                href={`${BASE}/detail/${split.id}`}
                className="flex items-center justify-between rounded-[14px] bg-white px-4 py-4 ring-1 ring-[var(--color-border)]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{split.title}</p>
                    <StatusPill tone="info">Auto-Pay / Manual</StatusPill>
                  </div>
                  <p className="mt-0.5 text-[13px] text-[var(--color-text-secondary)]">
                    Due {split.dueDate}
                  </p>
                </div>
                <Money cents={split.remainingCents} className="font-bold" />
              </Link>
            ))}
          </div>
        </section>

        {/* Open balances */}
        <section className="mb-8">
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Open balances
          </h2>
          <div className="overflow-hidden rounded-[14px] bg-white ring-1 ring-[var(--color-border)]">
            {open.map((split) => (
              <Link
                key={split.id}
                href={`${BASE}/detail/${split.id}`}
                className="flex items-center justify-between border-b border-[var(--color-divider)] px-4 py-3.5 last:border-b-0 hover:bg-[var(--color-background)]"
              >
                <div>
                  <p className="font-semibold">{split.title}</p>
                  <p className="text-[12px] text-[var(--color-text-secondary)]">
                    {split.owedToYouCents > 0 ? "Waiting on others" : "You owe"}
                  </p>
                </div>
                <span
                  className={
                    split.owedToYouCents > 0
                      ? "money font-bold text-[var(--color-success)]"
                      : "money font-bold text-[var(--color-warning)]"
                  }
                >
                  {split.owedToYouCents > 0 ? "+" : "−"}
                  <Money cents={split.owedToYouCents || split.youOweCents} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Recent */}
        <section>
          <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Recently completed
          </h2>
          <div className="space-y-2 opacity-80">
            {recent.map((split) => (
              <Link
                key={split.id}
                href={`${BASE}/detail/${split.id}`}
                className="flex items-center justify-between rounded-[12px] bg-white/80 px-4 py-3 ring-1 ring-[var(--color-border)]"
              >
                <p className="text-[14px] font-semibold text-[var(--color-text-secondary)]">
                  {split.title}
                </p>
                <StatusPill
                  tone={split.status === "settled" ? "success" : "danger"}
                >
                  {split.status === "settled" ? "Settled" : "Cancelled"}
                </StatusPill>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MockupShell>
  );
}
