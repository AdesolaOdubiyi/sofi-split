"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money } from "@/components/split/bits";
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
  if (external === "ext:maya") return "Maya";
  return external ?? "Guest";
}

function statusHuman(status: string) {
  const map: Record<string, string> = {
    AWAITING_ACCEPTANCE: "Waiting",
    SETTLED: "Paid",
    SCHEDULED_AUTO: "Auto-Pay",
    SCHEDULED_MANUAL: "Pay later",
    PARTIALLY_PAID: "Partial",
    PENDING: "Open",
  };
  return map[status] ?? status;
}

function DetailInner() {
  const params = useParams<{ id: string }>();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [persona, setPersona] = useState("user_1");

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
        title={split.title}
        subtitle={`Total $${(split.totalAmountCents / 100).toFixed(2)}${
          split.note ? ` · ${split.note}` : ""
        }`}
        actions={
          <>
            <SecondaryButton href="/split">Back</SecondaryButton>
            {needsMyAccept ? (
              <PrimaryButton href={acceptHref}>Accept &amp; Pay</PrimaryButton>
            ) : null}
            {canGrow ? (
              <PrimaryButton href={`/split/${split.id}/grow`}>
                Put money to work
              </PrimaryButton>
            ) : null}
          </>
        }
      />

      {split.participants.some(
        (p) => p.status === ParticipantStatus.AWAITING_ACCEPTANCE,
      ) ? (
        <Banner kind="success">
          <p className="font-semibold">Requests sent</p>
          <p className="mt-1">
            Next: switch to <strong>Jordan</strong> to pay, or open Maya&apos;s
            invite link.
          </p>
          {externalLinks.find(
            (l) => l.status === ParticipantStatus.AWAITING_ACCEPTANCE,
          ) ? (
            <div className="mt-3">
              <PrimaryButton
                href={`/split/external-pay/${
                  externalLinks.find(
                    (l) => l.status === ParticipantStatus.AWAITING_ACCEPTANCE,
                  )!.token
                }`}
              >
                Maya&apos;s pay link
              </PrimaryButton>
            </div>
          ) : null}
        </Banner>
      ) : null}

      {canGrow ? (
        <Banner kind="success">
          Jordan paid you. Choose where the money goes — Checking, Vault, Invest,
          or Crypto.
        </Banner>
      ) : null}

      {growAudit ? (
        <Banner kind="success">
          Saved to <strong>{String(growAudit.metadata.payoutMethod)}</strong>
        </Banner>
      ) : null}

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Metric label="Collected" value={<Money cents={paid} />} />
        <Metric label="Still owed" value={<Money cents={remaining} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardTitle>People</CardTitle>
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
                    <p className="text-xs text-muted">
                      {statusHuman(row.status)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Money
                    cents={row.amountOwedCents}
                    className="text-sm font-semibold"
                  />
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
                    <p className="text-xs text-muted">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                    <p className="mt-1 text-sm leading-snug">
                      {statusHuman(String(event.action)) === String(event.action)
                        ? String(event.action).replaceAll("_", " ")
                        : statusHuman(String(event.action))}
                    </p>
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
