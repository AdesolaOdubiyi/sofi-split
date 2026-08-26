"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money } from "@/components/split/bits";
import { Banner, Card, CardTitle, Metric, PageHeader } from "@/components/ui";
import { cancelSplitApi, disableAutopayApi, fetchSplit } from "@/lib/api/client";
import { encodeExternalPayToken } from "@/lib/external-pay-token";
import {
  DEMO_PERSONA_COOKIE,
  EXTERNAL_MAYA_REF,
  getSeedUser,
  isDemoPersonaId,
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
  const raw = match
    ? decodeURIComponent(match.split("=").slice(1).join("="))
    : "";
  return isDemoPersonaId(raw) ? raw : "user_1";
}

function initialsFor(userId: string | null, external: string | null) {
  if (userId) {
    const u = getSeedUser(userId);
    return u.initials;
  }
  if (external === EXTERNAL_MAYA_REF) return "MN";
  return "?";
}

function nameFor(userId: string | null, external: string | null) {
  if (userId) return getSeedUser(userId).name;
  if (external === EXTERNAL_MAYA_REF) return "Maya";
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
  const router = useRouter();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [persona, setPersona] = useState("user_1");
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [disablingAutopay, setDisablingAutopay] = useState(false);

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

  useEffect(() => {
    if (!split || persona !== EXTERNAL_MAYA_REF) return;
    const maya = split.participants.find(
      (p) => p.externalContactRef === EXTERNAL_MAYA_REF,
    );
    if (!maya) return;
    router.replace(
      `/split/external-pay/${encodeExternalPayToken(split.id, maya.id)}`,
    );
  }, [split, persona, router]);

  if (error) {
    return <Banner kind="error">{error}</Banner>;
  }
  if (!split) {
    return <p className="text-sm text-muted">Loading split…</p>;
  }

  if (persona === EXTERNAL_MAYA_REF) {
    return <p className="text-sm text-muted">Opening Maya’s pay experience…</p>;
  }

  const paid = split.participants.reduce((s, p) => s + p.amountPaidCents, 0);
  const remaining = split.participants.reduce(
    (s, p) => s + Math.max(0, p.amountOwedCents - p.amountPaidCents),
    0,
  );
  const growAudit = split.auditEvents?.find(
    (a) => a.action === AuditAction.GROW_DESTINATION_SELECTED,
  );
  const allPaid = remaining === 0 && paid > 0;
  const canGrow = persona === split.creatorId && paid > 0 && !growAudit;
  const waitingOnPeople = split.participants.some(
    (p) => p.status === ParticipantStatus.AWAITING_ACCEPTANCE,
  );

  const me = split.participants.find((p) => p.userId === persona);
  const needsMyAccept =
    me?.status === ParticipantStatus.AWAITING_ACCEPTANCE;
  const acceptHref = `/split/${split.id}/accept`;

  const canCancelFuture =
    persona === split.creatorId &&
    split.dueDate != null &&
    split.status !== SplitEventStatus.SETTLED &&
    split.status !== SplitEventStatus.CANCELLED &&
    !split.participants.some((p) => p.status === ParticipantStatus.SETTLED);

  const myAutoPay =
    me?.status === ParticipantStatus.SCHEDULED_AUTO ? me : undefined;

  async function cancelFutureSplit() {
    setCancelling(true);
    setError(null);
    try {
      await cancelSplitApi(split!.id);
      setConfirmingCancel(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not cancel");
    } finally {
      setCancelling(false);
    }
  }

  async function disableMyAutopay() {
    setDisablingAutopay(true);
    setError(null);
    try {
      await disableAutopayApi(split!.id);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not disable Auto-Pay");
    } finally {
      setDisablingAutopay(false);
    }
  }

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
            {myAutoPay ? (
              <SecondaryButton
                type="button"
                disabled={disablingAutopay}
                onClick={disableMyAutopay}
              >
                {disablingAutopay ? "Disabling…" : "Disable Auto-Pay"}
              </SecondaryButton>
            ) : null}
            {canCancelFuture ? (
              <SecondaryButton
                type="button"
                onClick={() => setConfirmingCancel(true)}
              >
                Cancel future split
              </SecondaryButton>
            ) : null}
            {canGrow ? (
              <PrimaryButton href={`/split/${split.id}/grow`}>
                {allPaid ? "Route your money" : "Put money to work"}
              </PrimaryButton>
            ) : null}
          </>
        }
      />

      {confirmingCancel ? (
        <Banner kind="warning">
          <p className="font-semibold">Cancel this future split?</p>
          <p className="mt-1">
            This invalidates any Auto-Pay authorization and notifies everyone.
            The split and its history stay visible, marked Cancelled.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <SecondaryButton
              type="button"
              disabled={cancelling}
              onClick={() => setConfirmingCancel(false)}
            >
              Keep it
            </SecondaryButton>
            <PrimaryButton
              type="button"
              disabled={cancelling}
              onClick={cancelFutureSplit}
            >
              {cancelling ? "Cancelling…" : "Yes, cancel split"}
            </PrimaryButton>
          </div>
        </Banner>
      ) : null}

      {waitingOnPeople && persona === split.creatorId ? (
        <Banner kind="success">
          <p className="font-semibold">Requests sent</p>
          <p className="mt-1">
            Switch <strong>Viewing as</strong> to <strong>Jordan</strong> (SoFi)
            or <strong>Maya</strong> (not on SoFi) to pay from their side.
          </p>
        </Banner>
      ) : null}

      {canGrow ? (
        <Banner kind="success">
          <p className="font-semibold">
            {allPaid
              ? "Everyone paid you back"
              : "Money landed in your Split"}
          </p>
          <p className="mt-1">
            As a SoFi member, choose where it goes next — Checking, Savings
            Vault, Invest, or Crypto.
          </p>
          <div className="mt-3">
            <PrimaryButton href={`/split/${split.id}/grow`}>
              Choose destination
            </PrimaryButton>
          </div>
        </Banner>
      ) : null}

      {growAudit ? (
        <Banner kind="success">
          Routed to <strong>{String(growAudit.metadata.payoutMethod)}</strong>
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
