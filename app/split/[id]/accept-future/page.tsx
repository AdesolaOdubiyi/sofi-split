"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, PageHeader } from "@/components/ui";
import { acceptSplitApi, fetchSplit } from "@/lib/api/client";
import {
  DEMO_PERSONA_COOKIE,
  getSeedUser,
  isSeedUserId,
} from "@/infrastructure/auth/current-user";
import { PaymentMode, ParticipantStatus, type SplitEvent } from "@/domain/split/types";

function currentPersona(): string {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
  const value = match?.split("=")[1];
  return value && isSeedUserId(value) ? value : "user_1";
}

export default function AcceptFuturePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<
    PaymentMode.AUTO_FUTURE | PaymentMode.MANUAL_FUTURE
  >(PaymentMode.AUTO_FUTURE);
  const [userId, setUserId] = useState("user_1");

  const load = useCallback(async () => {
    try {
      setUserId(currentPersona());
      setSplit(await fetchSplit(params.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await acceptSplitApi(params.id, { paymentMode: mode });
      router.push(`/split/${params.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Accept failed");
      setBusy(false);
    }
  }

  if (!split) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          {error ? <Banner kind="error">{error}</Banner> : (
            <p className="text-sm text-muted">Loading…</p>
          )}
        </div>
      </SplitShell>
    );
  }

  const me = split.participants.find((p) => p.userId === userId);
  if (!me) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="warning">Switch to a participant persona to accept.</Banner>
          <SecondaryButton href="/split">Tracker</SecondaryButton>
        </div>
      </SplitShell>
    );
  }

  if (
    me.status === ParticipantStatus.SCHEDULED_AUTO ||
    me.status === ParticipantStatus.SCHEDULED_MANUAL
  ) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="success">Already scheduled ({me.status}).</Banner>
          <PrimaryButton href="/split">View tracker</PrimaryButton>
        </div>
      </SplitShell>
    );
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          eyebrow="Future obligation"
          title={split.title}
          subtitle={`From ${getSeedUser(split.creatorId).name} · Due ${
            split.dueDate
              ? new Date(split.dueDate).toLocaleDateString()
              : "TBD"
          }`}
        />
        {error ? <Banner kind="error">{error}</Banner> : null}
        <Banner kind="success">
          No money moves today. Choose how you want to pay on the due date.
        </Banner>
        <Card className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Your share
          </p>
          <p className="mt-2 text-5xl font-bold tracking-tight">
            <Money cents={me.amountOwedCents} />
          </p>
        </Card>
        <Card className="!p-0 overflow-hidden">
          <button
            type="button"
            onClick={() => setMode(PaymentMode.AUTO_FUTURE)}
            className={[
              "w-full border-b border-line px-5 py-5 text-left hover:bg-accent-soft/50",
              mode === PaymentMode.AUTO_FUTURE ? "bg-accent-soft/40" : "",
            ].join(" ")}
          >
            <div className="flex items-center gap-2">
              <StatusPill tone="info">Recommended</StatusPill>
              <p className="text-sm font-semibold">Accept &amp; Auto-Pay</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              Authorize SoFi to pay on the due date. Disable anytime before settlement.
            </p>
          </button>
          <button
            type="button"
            onClick={() => setMode(PaymentMode.MANUAL_FUTURE)}
            className={[
              "w-full px-5 py-5 text-left hover:bg-accent-soft/50",
              mode === PaymentMode.MANUAL_FUTURE ? "bg-accent-soft/40" : "",
            ].join(" ")}
          >
            <p className="text-sm font-semibold">Accept &amp; Pay Later</p>
            <p className="mt-2 text-sm text-muted">
              Confirm the amount. You&apos;ll pay manually when due — nothing charges today.
            </p>
          </button>
        </Card>
        <div className="mt-8 flex flex-wrap gap-2">
          <SecondaryButton href="/split">Not now</SecondaryButton>
          <PrimaryButton type="button" disabled={busy} onClick={confirm}>
            {busy ? "Saving…" : "Confirm choice"}
          </PrimaryButton>
        </div>
      </div>
    </SplitShell>
  );
}
