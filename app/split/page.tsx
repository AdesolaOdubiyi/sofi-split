"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Money, StatusPill } from "@/components/split/bits";
import { Card, Metric, PageHeader, Banner } from "@/components/ui";
import {
  fetchMayaInbox,
  fetchTracker,
  resetDemoApi,
  type MayaInboxItem,
} from "@/lib/api/client";
import type { TrackerEntry, TrackerView } from "@/domain/split/types";
import {
  ParticipantStatus,
  SplitEventStatus,
} from "@/domain/split/types";
import {
  DEMO_PERSONA_COOKIE,
  EXTERNAL_MAYA_REF,
  isDemoPersonaId,
  type DemoPersonaId,
} from "@/infrastructure/auth/current-user";

type TabId = "all" | "owedToYou" | "youOwe" | "scheduled" | "settled" | "cancelledOrDisputed";

const TABS: { id: TabId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "owedToYou", label: "Owed to you" },
  { id: "youOwe", label: "You owe" },
  { id: "scheduled", label: "Scheduled" },
  { id: "settled", label: "Settled" },
  { id: "cancelledOrDisputed", label: "Cancelled" },
];

function readPersona(): DemoPersonaId {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
  const raw = match
    ? decodeURIComponent(match.split("=").slice(1).join("="))
    : "";
  return isDemoPersonaId(raw) ? raw : "user_1";
}

function statusTone(entry: TrackerEntry) {
  if (entry.status === SplitEventStatus.SETTLED) return "success" as const;
  if (entry.status === SplitEventStatus.PARTIALLY_PAID) return "warning" as const;
  if (entry.participantStatus === ParticipantStatus.AWAITING_ACCEPTANCE) {
    return "info" as const;
  }
  return "neutral" as const;
}

function statusLabel(entry: TrackerEntry) {
  if (entry.status === SplitEventStatus.SETTLED) return "Settled";
  if (entry.status === SplitEventStatus.PARTIALLY_PAID) return "Partial";
  if (entry.participantStatus === ParticipantStatus.AWAITING_ACCEPTANCE) {
    return entry.isCreator ? "Waiting" : "Pay now";
  }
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
  const [persona, setPersona] = useState<DemoPersonaId>("user_1");
  const [tracker, setTracker] = useState<TrackerView | null>(null);
  const [mayaItems, setMayaItems] = useState<MayaInboxItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("all");
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const isMaya = persona === EXTERNAL_MAYA_REF;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const who = readPersona();
    setPersona(who);
    try {
      if (who === EXTERNAL_MAYA_REF) {
        const inbox = await fetchMayaInbox();
        setMayaItems(inbox.items);
        setTracker(null);
      } else {
        setTracker(await fetchTracker());
        setMayaItems([]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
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
    if (!tracker) return { owed: 0, owe: 0 };
    return {
      owed: tracker.owedToYou.reduce((s, e) => s + e.amountRemainingCents, 0),
      owe: tracker.youOwe.reduce((s, e) => s + e.amountRemainingCents, 0),
    };
  }, [tracker]);

  async function startOver() {
    setResetting(true);
    try {
      await resetDemoApi();
      await fetch("/api/demo/persona", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "user_1" }),
      });
      window.location.href = "/split";
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reset failed");
      setResetting(false);
    }
  }

  if (isMaya) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
          <PageHeader
            title="Payment requests"
            subtitle="You’re viewing as Maya — not on SoFi yet. Pay with a bank or card."
            actions={
              <SecondaryButton
                type="button"
                disabled={resetting}
                onClick={startOver}
              >
                {resetting ? "Resetting…" : "Start over"}
              </SecondaryButton>
            }
          />
          {error ? <Banner kind="error">{error}</Banner> : null}
          <Card className="!p-0 overflow-hidden">
            {loading ? (
              <p className="px-5 py-10 text-center text-sm text-muted">
                Loading…
              </p>
            ) : mayaItems.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <p className="text-base font-semibold">No requests yet</p>
                <p className="mt-2 text-sm text-muted">
                  Switch to Alex, send a dinner split that includes Maya, then
                  come back here.
                </p>
              </div>
            ) : (
              mayaItems.map((item, i) => (
                <Link
                  key={item.token}
                  href={`/split/external-pay/${item.token}`}
                  className={[
                    "flex items-center justify-between gap-4 px-5 py-4 hover:bg-accent-soft/50",
                    i < mayaItems.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.needsPay ? "Alex asked you to pay" : "Paid"}
                    </p>
                  </div>
                  <div className="text-right">
                    <Money
                      cents={item.amountOwedCents}
                      className="text-sm font-semibold"
                    />
                    <div className="mt-1">
                      <StatusPill tone={item.needsPay ? "warning" : "success"}>
                        {item.needsPay ? "Pay now" : "Paid"}
                      </StatusPill>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </Card>
        </div>
      </SplitShell>
    );
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          title="Split Tracker"
          subtitle="What you’re owed and what you owe."
          actions={
            <div className="flex flex-wrap gap-2">
              <SecondaryButton
                type="button"
                disabled={resetting}
                onClick={startOver}
              >
                {resetting ? "Resetting…" : "Start over"}
              </SecondaryButton>
              <PrimaryButton href="/split/create">New split</PrimaryButton>
            </div>
          }
        />

        {error ? <Banner kind="error">{error}</Banner> : null}

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <Metric label="Owed to you" value={<Money cents={summary.owed} />} />
          <Metric label="You owe" value={<Money cents={summary.owe} />} />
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
            </button>
          ))}
        </div>

        <Card className="!p-0 overflow-hidden">
          {loading ? (
            <p className="px-5 py-10 text-center text-sm text-muted">Loading…</p>
          ) : rows.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-base font-semibold text-ink">No splits yet</p>
              <p className="mt-2 text-sm text-muted">
                Split a dinner and track who pays you back.
              </p>
              <div className="mt-6">
                <PrimaryButton href="/split/create">New split</PrimaryButton>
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
                entry.participantStatus ===
                  ParticipantStatus.AWAITING_ACCEPTANCE;
              const href = needsPay
                ? `/split/${entry.splitEventId}/accept`
                : `/split/${entry.splitEventId}`;

              return (
                <Link
                  key={`${entry.splitEventId}-${i}`}
                  href={href}
                  className={[
                    "grid grid-cols-1 gap-2 px-5 py-4 transition-colors hover:bg-accent-soft/50 md:grid-cols-[1fr_120px_140px] md:items-center",
                    i < rows.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">
                        {entry.title}
                      </p>
                      {needsPay ? (
                        <StatusPill tone="warning">Pay now</StatusPill>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      Total <Money cents={entry.totalAmountCents} />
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
      </div>
    </SplitShell>
  );
}
