"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SplitShell, PrimaryButton } from "@/components/split/shell";
import { Money, StatusPill } from "@/components/split/bits";
import { Card, Metric, PageHeader, Banner } from "@/components/ui";
import { fetchTracker } from "@/lib/api/client";
import type { TrackerEntry, TrackerView } from "@/domain/split/types";
import {
  ParticipantStatus,
  SplitEventStatus,
} from "@/domain/split/types";

type TabId = keyof TrackerView | "all";

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "owedToYou", label: "Owed to You" },
  { id: "youOwe", label: "You Owe" },
  { id: "scheduled", label: "Scheduled" },
  { id: "settled", label: "Settled" },
  { id: "cancelledOrDisputed", label: "Cancelled" },
];

function statusTone(entry: TrackerEntry) {
  if (entry.status === SplitEventStatus.SETTLED) return "success" as const;
  if (entry.status === SplitEventStatus.PARTIALLY_PAID) return "warning" as const;
  if (
    entry.status === SplitEventStatus.CANCELLED ||
    entry.status === SplitEventStatus.DISPUTED
  ) {
    return "danger" as const;
  }
  if (
    entry.participantStatus === ParticipantStatus.SCHEDULED_AUTO ||
    entry.participantStatus === ParticipantStatus.SCHEDULED_MANUAL ||
    entry.participantStatus === ParticipantStatus.AWAITING_ACCEPTANCE
  ) {
    return "info" as const;
  }
  return "neutral" as const;
}

function statusLabel(entry: TrackerEntry) {
  if (entry.status === SplitEventStatus.SETTLED) return "Settled";
  if (entry.status === SplitEventStatus.PARTIALLY_PAID) return "Partially paid";
  if (entry.status === SplitEventStatus.CANCELLED) return "Cancelled";
  if (entry.participantStatus === ParticipantStatus.SCHEDULED_AUTO)
    return "Auto-Pay scheduled";
  if (entry.participantStatus === ParticipantStatus.SCHEDULED_MANUAL)
    return "Pay later scheduled";
  if (entry.participantStatus === ParticipantStatus.AWAITING_ACCEPTANCE)
    return entry.isCreator ? "Awaiting others" : "Needs action";
  return entry.status;
}

function flatten(tracker: TrackerView): TrackerEntry[] {
  return [
    ...tracker.owedToYou,
    ...tracker.youOwe,
    ...tracker.scheduled,
    ...tracker.settled,
    ...tracker.cancelledOrDisputed,
  ];
}

export default function SplitTrackerPage() {
  const [tracker, setTracker] = useState<TrackerView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTracker();
      setTracker(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load tracker");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rows = useMemo(() => {
    if (!tracker) return [];
    if (tab === "all") return flatten(tracker);
    return tracker[tab];
  }, [tracker, tab]);

  const summary = useMemo(() => {
    if (!tracker) return { owed: 0, owe: 0, scheduled: 0 };
    return {
      owed: tracker.owedToYou.reduce((s, e) => s + e.amountRemainingCents, 0),
      owe: tracker.youOwe.reduce((s, e) => s + e.amountRemainingCents, 0),
      scheduled: tracker.scheduled.reduce((s, e) => s + e.amountRemainingCents, 0),
    };
  }, [tracker]);

  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          eyebrow="SoFi Split"
          title="Split Tracker"
          subtitle="Balances first — what you're owed, what you owe, what's scheduled."
          actions={
            <PrimaryButton href="/split/create">Split This</PrimaryButton>
          }
        />

        {error ? <Banner kind="error">{error}</Banner> : null}

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Metric label="Owed to you" value={<Money cents={summary.owed} />} />
          <Metric label="You owe" value={<Money cents={summary.owe} />} />
          <Metric label="Scheduled" value={<Money cents={summary.scheduled} />} />
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={[
                "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold",
                tab === t.id
                  ? "bg-accent text-white"
                  : "border border-line bg-white text-muted hover:border-accent hover:text-accent",
              ].join(" ")}
            >
              {t.label}
              {tracker && t.id !== "all" ? (
                <span className="ml-1 opacity-70">({tracker[t.id].length})</span>
              ) : null}
            </button>
          ))}
        </div>

        <Card className="!p-0 overflow-hidden">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Loading…</p>
          ) : rows.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-semibold text-muted">
                Your Split Tracker is empty
              </p>
              <p className="mt-1 text-xs text-muted">
                Cold start — create the first split from a checking purchase, then
                watch owed / you-owe / scheduled build up.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <PrimaryButton href="/split/create">Split This</PrimaryButton>
                <PrimaryButton href="/split/create?mode=future">
                  Create future split
                </PrimaryButton>
              </div>
            </div>
          ) : (
            rows.map((entry, i) => {
              const owedToYou =
                entry.isCreator && entry.amountRemainingCents > 0
                  ? entry.amountRemainingCents
                  : 0;
              const youOwe =
                !entry.isCreator && entry.amountRemainingCents > 0
                  ? entry.amountRemainingCents
                  : 0;
              const needsPay =
                !entry.isCreator &&
                entry.participantStatus === ParticipantStatus.AWAITING_ACCEPTANCE;
              const href = needsPay
                ? entry.dueDate
                  ? `/split/${entry.splitEventId}/accept-future`
                  : `/split/${entry.splitEventId}/accept`
                : `/split/${entry.splitEventId}`;

              return (
                <Link
                  key={`${entry.splitEventId}-${entry.participantStatus}-${i}`}
                  href={href}
                  className={[
                    "grid grid-cols-1 gap-2 px-5 py-4 transition-colors hover:bg-accent-soft/50 md:grid-cols-[1fr_120px_120px_160px] md:items-center",
                    i < rows.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">{entry.title}</p>
                      {entry.dueDate ? (
                        <StatusPill tone="info">Future</StatusPill>
                      ) : null}
                      {needsPay ? (
                        <StatusPill tone="warning">Action</StatusPill>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      Total <Money cents={entry.totalAmountCents} />
                      {entry.dueDate
                        ? ` · Due ${new Date(entry.dueDate).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  <p className="text-sm font-semibold md:text-right">
                    {owedToYou > 0 ? (
                      <span className="text-success">
                        +<Money cents={owedToYou} />
                      </span>
                    ) : youOwe > 0 ? (
                      <span className="text-warn">
                        −<Money cents={youOwe} />
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </p>
                  <p className="text-sm font-semibold tabular-nums md:text-right">
                    <Money cents={entry.amountRemainingCents} />
                  </p>
                  <div className="md:text-right">
                    <StatusPill tone={statusTone(entry)}>
                      {statusLabel(entry)}
                    </StatusPill>
                  </div>
                </Link>
              );
            })
          )}
        </Card>

        <p className="mt-6 text-xs text-muted">
          Reset to empty: run{" "}
          <code className="rounded bg-white px-1">npm run db:reset</code> then
          refresh. Header persona switch walks Acts 2–4.
        </p>
      </div>
    </SplitShell>
  );
}
