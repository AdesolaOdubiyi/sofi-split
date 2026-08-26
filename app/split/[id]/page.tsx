"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, CardTitle, Metric, PageHeader } from "@/components/ui";
import { fetchSplit } from "@/lib/api/client";
import { encodeExternalPayToken } from "@/lib/external-pay-token";
import {
  DEMO_PERSONA_COOKIE,
  getSeedUser,
  isSeedUserId,
} from "@/infrastructure/auth/current-user";
import {
  AuditAction,
  ParticipantStatus,
  SplitEventStatus,
  type SplitEvent,
} from "@/domain/split/types";
import { Suspense } from "react";

function currentPersona(): string {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
  const value = match?.split("=")[1];
  return value && isSeedUserId(value) ? value : "user_1";
}

function initialsFor(userId: string | null, external: string | null) {
  if (userId) {
    const u = getSeedUser(userId);
    return u.initials;
  }
  if (external) return external.slice(0, 2).toUpperCase().replace(":", "");
  return "?";
}

function nameFor(userId: string | null, external: string | null) {
  if (userId) return getSeedUser(userId).name;
  return external ?? "External";
}

function DetailInner() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [persona, setPersona] = useState("user_1");
  const extToken = search.get("ext");

  const load = useCallback(async () => {
    try {
      setPersona(currentPersona());
      const data = await fetchSplit(params.id);
      setSplit(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return <Banner kind="error">{error}</Banner>;
  }
  if (!split) {
    return <p className="text-sm text-muted">Loading split…</p>;
  }

  const paid = split.participants.reduce((s, p) => s + p.amountPaidCents, 0);
  const remaining = split.participants.reduce(
    (s, p) => s + Math.max(0, p.amountOwedCents - p.amountPaidCents),
    0,
  );
  const growAudit = split.auditEvents?.find(
    (a) => a.action === AuditAction.GROW_DESTINATION_SELECTED,
  );
  const canGrow = persona === split.creatorId && paid > 0 && !growAudit;

  const me = split.participants.find((p) => p.userId === persona);
  const needsMyAccept =
    me?.status === ParticipantStatus.AWAITING_ACCEPTANCE;
  const acceptHref = split.dueDate
    ? `/split/${split.id}/accept-future`
    : `/split/${split.id}/accept`;

  const externalLinks = split.participants
    .filter((p) => p.externalContactRef && !p.userId)
    .map((p) => ({
      ref: p.externalContactRef!,
      token: encodeExternalPayToken(split.id, p.id),
      status: p.status,
      owed: p.amountOwedCents,
    }));

  return (
    <>
      <PageHeader
        eyebrow="Split event"
        title={split.title}
        subtitle={[
          `Total $${(split.totalAmountCents / 100).toFixed(2)}`,
          split.dueDate
            ? `Due ${new Date(split.dueDate).toLocaleDateString()}`
            : null,
          split.note,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <>
            <SecondaryButton href="/split">Tracker</SecondaryButton>
            {needsMyAccept ? (
              <PrimaryButton href={acceptHref}>
                {split.dueDate ? "Respond" : "Accept & Pay"}
              </PrimaryButton>
            ) : null}
            {canGrow ? (
              <PrimaryButton href={`/split/${split.id}/grow`}>
                Put it to work
              </PrimaryButton>
            ) : null}
          </>
        }
      />

      {needsMyAccept ? (
        <Banner kind="warning">
          <p className="font-semibold">Your share needs a response</p>
          <p className="mt-1">
            You owe{" "}
            <strong>
              ${((me?.amountOwedCents ?? 0) / 100).toFixed(2)}
            </strong>
            .{" "}
            <a className="font-semibold underline" href={acceptHref}>
              {split.dueDate
                ? "Choose Auto-Pay or Pay Later"
                : "Review and Accept & Pay"}
            </a>
          </p>
        </Banner>
      ) : null}

      {extToken ? (
        <Banner kind="success">
          <p className="font-semibold">Requests sent</p>
          <p className="mt-1">
            Copy Maya&apos;s external pay link for Act 3:{" "}
            <a
              className="font-semibold underline"
              href={`/split/external-pay/${extToken}`}
            >
              Open pay link
            </a>
          </p>
        </Banner>
      ) : null}

      {growAudit ? (
        <Banner kind="success">
          Grow destination saved:{" "}
          <strong>{String(growAudit.metadata.payoutMethod)}</strong>
        </Banner>
      ) : null}

      <div className="mb-6 flex flex-wrap gap-2">
        <StatusPill
          tone={
            split.status === SplitEventStatus.SETTLED
              ? "success"
              : split.status === SplitEventStatus.PARTIALLY_PAID
                ? "warning"
                : "info"
          }
        >
          {split.status}
        </StatusPill>
        {split.dueDate ? <StatusPill tone="info">Future</StatusPill> : null}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Metric label="Paid" value={<Money cents={paid} />} />
        <Metric label="Remaining" value={<Money cents={remaining} />} />
        <Metric
          label="Your creator position"
          value={<Money cents={remaining} />}
        />
      </div>

      {externalLinks.length > 0 ? (
        <Card className="mb-6">
          <CardTitle>External pay links</CardTitle>
          <ul className="space-y-2">
            {externalLinks.map((l) => (
              <li key={l.token} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>
                  {l.ref} · <Money cents={l.owed} /> · {l.status}
                </span>
                <PrimaryButton href={`/split/external-pay/${l.token}`}>
                  Open link
                </PrimaryButton>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardTitle>Participants</CardTitle>
          <ul>
            {split.participants.map((row, i) => (
              <li
                key={row.id}
                className={[
                  "flex items-center justify-between py-3.5",
                  i < split.participants.length - 1 ? "border-b border-line" : "",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    initials={initialsFor(row.userId, row.externalContactRef)}
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      {nameFor(row.userId, row.externalContactRef)}
                    </p>
                    <p className="text-xs text-muted">{row.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Money cents={row.amountOwedCents} className="text-sm font-semibold" />
                  <p className="text-xs text-muted">
                    Paid <Money cents={row.amountPaidCents} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>Activity</CardTitle>
          <ol>
            {(split.auditEvents ?? [])
              .slice()
              .reverse()
              .map((event, i, arr) => (
                <li
                  key={event.id}
                  className={[
                    "flex gap-3 py-3.5",
                    i < arr.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                    <p className="mt-1 text-sm leading-snug">{event.action}</p>
                  </div>
                </li>
              ))}
          </ol>
        </Card>
      </div>
    </>
  );
}

export default function SplitDetailPage() {
  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <DetailInner />
        </Suspense>
      </div>
    </SplitShell>
  );
}
