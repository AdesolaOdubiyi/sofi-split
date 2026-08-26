import Link from "next/link";
import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { PageHeader, Metric } from "@/components/ui";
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
    <MockupShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={BASE} />

        <PageHeader
          eyebrow="SoFi Split"
          title="Split Tracker"
          subtitle="Balances first — what you're owed, what you owe, what's scheduled."
          actions={<PrimaryButton href={`${BASE}/create`}>Create Split</PrimaryButton>}
        />

        <div className="mb-10 grid gap-8 border-b border-line pb-10 sm:grid-cols-3">
          <Metric label="Owed to you" value={money(SUMMARY.owedToYouCents)} />
          <Metric label="You owe" value={money(SUMMARY.youOweCents)} />
          <Metric label="Scheduled" value={money(SUMMARY.scheduledCents)} />
        </div>

        <div className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
          {TABS.map((tab) => (
            <span
              key={tab.id}
              className={[
                "pb-1 text-xs font-medium uppercase tracking-[0.14em]",
                tab.id === "all"
                  ? "border-b-2 border-accent text-ink"
                  : "text-muted",
              ].join(" ")}
            >
              {tab.label}
            </span>
          ))}
        </div>

        <div>
          <div className="hidden grid-cols-[1fr_120px_120px_140px] gap-2 border-b border-line pb-2 text-xs uppercase tracking-wide text-muted md:grid">
            <span>Split</span>
            <span className="text-right">Your position</span>
            <span className="text-right">Remaining</span>
            <span className="text-right">Status</span>
          </div>
          {MOCK_SPLITS.map((split) => (
            <Link
              key={split.id}
              href={`${BASE}/detail/${split.id}`}
              className="grid grid-cols-1 gap-2 border-b border-line py-3.5 transition-colors duration-150 hover:bg-accent-soft/40 md:grid-cols-[1fr_120px_120px_140px] md:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-ink">
                    {split.title}
                  </p>
                  {split.isFuture ? <StatusPill tone="info">Future</StatusPill> : null}
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  Total <Money cents={split.totalCents} /> · {split.participants.length}{" "}
                  people
                  {split.dueDate ? ` · Due ${split.dueDate}` : ""}
                </p>
              </div>
              <p className="text-sm font-semibold md:text-right">
                {split.owedToYouCents > 0 ? (
                  <span className="text-accent">
                    +<Money cents={split.owedToYouCents} />
                  </span>
                ) : split.youOweCents > 0 ? (
                  <span className="text-warn">
                    −<Money cents={split.youOweCents} />
                  </span>
                ) : (
                  <span className="text-muted">—</span>
                )}
              </p>
              <p className="text-sm font-semibold tabular-nums md:text-right">
                {money(split.remainingCents)}
              </p>
              <div className="md:text-right">
                <StatusPill tone={statusTone(split.status)}>
                  {statusLabel(split)}
                </StatusPill>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </MockupShell>
  );
}
