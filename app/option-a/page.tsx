import Link from "next/link";
import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, SUMMARY, money } from "@/lib/mockups/data";
import type { MockSplit } from "@/lib/mockups/data";

const BASE = "/option-a";

const TABS = [
  { id: "all", label: "All" },
  { id: "owedToYou", label: "Owed to You" },
  { id: "youOwe", label: "You Owe" },
  { id: "scheduled", label: "Scheduled" },
  { id: "settled", label: "Settled" },
  { id: "cancelledOrDisputed", label: "Cancelled" },
] as const;

function statusTone(s: MockSplit["status"]) {
  if (s === "settled") return "success" as const;
  if (s === "partial" || s === "scheduled" || s === "pending") return "warning" as const;
  if (s === "cancelled" || s === "disputed") return "danger" as const;
  return "neutral" as const;
}

function statusLabel(s: MockSplit) {
  if (s.status === "partial") return "Partially paid";
  if (s.status === "scheduled") return s.dueDate ? `Due ${s.dueDate}` : "Scheduled";
  if (s.status === "pending") return "Awaiting payment";
  if (s.status === "settled") return "Settled";
  if (s.status === "cancelled") return "Cancelled";
  return s.status;
}

export default function OptionAHome() {
  return (
    <MockupShell direction="a">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={BASE} />

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              SoFi Split
            </p>
            <h1 className="mt-1 text-[32px] font-bold tracking-tight">Split Tracker</h1>
            <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">
              Balances first — scan what you&apos;re owed, what you owe, and what&apos;s scheduled.
            </p>
          </div>
          <PrimaryButton href={`${BASE}/create`}>Create Split</PrimaryButton>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <SummaryCard
            label="Owed to you"
            cents={SUMMARY.owedToYouCents}
            hint="Open payment requests"
            tone="in"
          />
          <SummaryCard
            label="You owe"
            cents={SUMMARY.youOweCents}
            hint="Includes upcoming shares"
            tone="out"
          />
          <SummaryCard
            label="Scheduled"
            cents={SUMMARY.scheduledCents}
            hint="Future obligations"
            tone="future"
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-1 rounded-[12px] bg-white p-1 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          {TABS.map((tab) => (
            <span
              key={tab.id}
              className={[
                "cursor-default rounded-[10px] px-3 py-2 text-[13px] font-semibold",
                tab.id === "all"
                  ? "bg-[var(--color-background)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-secondary)]",
              ].join(" ")}
            >
              {tab.label}
            </span>
          ))}
        </div>

        <div className="overflow-hidden rounded-[16px] bg-white shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <div className="grid grid-cols-[1fr_120px_120px_140px] gap-2 border-b border-[var(--color-border)] bg-[var(--color-background)] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)] max-md:hidden">
            <span>Split</span>
            <span className="text-right">Your position</span>
            <span className="text-right">Remaining</span>
            <span className="text-right">Status</span>
          </div>
          {MOCK_SPLITS.map((split) => (
            <Link
              key={split.id}
              href={`${BASE}/detail/${split.id}`}
              className="grid grid-cols-1 gap-2 border-b border-[var(--color-divider)] px-5 py-4 transition-colors hover:bg-[var(--color-background)] md:grid-cols-[1fr_120px_120px_140px] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-[15px] font-bold">{split.title}</p>
                  {split.isFuture ? <StatusPill tone="info">Future</StatusPill> : null}
                </div>
                <p className="mt-0.5 text-[13px] text-[var(--color-text-secondary)]">
                  Total <Money cents={split.totalCents} /> · {split.participants.length} people
                  {split.dueDate ? ` · Due ${split.dueDate}` : ""}
                </p>
              </div>
              <p className="text-[15px] font-semibold md:text-right">
                {split.owedToYouCents > 0 ? (
                  <span className="text-[var(--color-success)]">
                    +<Money cents={split.owedToYouCents} />
                  </span>
                ) : split.youOweCents > 0 ? (
                  <span className="text-[var(--color-warning)]">
                    −<Money cents={split.youOweCents} />
                  </span>
                ) : (
                  <span className="text-[var(--color-text-secondary)]">—</span>
                )}
              </p>
              <p className="money text-[15px] font-semibold md:text-right">
                {money(split.remainingCents)}
              </p>
              <div className="md:text-right">
                <StatusPill tone={statusTone(split.status)}>{statusLabel(split)}</StatusPill>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </MockupShell>
  );
}

function SummaryCard({
  label,
  cents,
  hint,
  tone,
}: {
  label: string;
  cents: number;
  hint: string;
  tone: "in" | "out" | "future";
}) {
  const accent =
    tone === "in"
      ? "border-l-[var(--color-success)]"
      : tone === "out"
        ? "border-l-[var(--color-warning)]"
        : "border-l-[var(--color-link)]";
  return (
    <div
      className={`rounded-[16px] border-l-4 bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)] ${accent}`}
    >
      <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
        {label}
      </p>
      <p className="money mt-2 text-[28px] font-bold tracking-tight">{money(cents)}</p>
      <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">{hint}</p>
    </div>
  );
}
