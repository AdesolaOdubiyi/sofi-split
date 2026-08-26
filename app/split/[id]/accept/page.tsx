"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, PageHeader } from "@/components/ui";
import { acceptSplitApi, fetchSplit } from "@/lib/api/client";
import { getSeedUser, DEMO_PERSONA_COOKIE, isSeedUserId } from "@/infrastructure/auth/current-user";
import { ParticipantStatus, type SplitEvent } from "@/domain/split/types";

function currentPersona(): string {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
  const value = match?.split("=")[1];
  return value && isSeedUserId(value) ? value : "user_1";
}

export default function AcceptPayPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [userId, setUserId] = useState("user_1");

  const load = useCallback(async () => {
    try {
      setUserId(currentPersona());
      const data = await fetchSplit(params.id);
      setSplit(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }, [params.id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      await acceptSplitApi(params.id, {});
      router.push(`/split/${params.id}?paid=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
      setBusy(false);
    }
  }

  if (!split) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          {error ? <Banner kind="error">{error}</Banner> : (
            <p className="text-sm text-muted">Loading request…</p>
          )}
        </div>
      </SplitShell>
    );
  }

  const me = split.participants.find((p) => p.userId === userId);
  const creator = getSeedUser(split.creatorId);

  if (!me) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="warning">
            You&apos;re not a participant on this split. Switch persona in the header.
          </Banner>
          <SecondaryButton href="/split">Back to tracker</SecondaryButton>
        </div>
      </SplitShell>
    );
  }

  if (
    me.status !== ParticipantStatus.AWAITING_ACCEPTANCE
  ) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="warning">
            Nothing to accept right now (status: {me.status}). Open Tracker and
            pick a request that still needs action.
          </Banner>
          <SecondaryButton href="/split">Back to tracker</SecondaryButton>
        </div>
      </SplitShell>
    );
  }

  if (split.dueDate) {
    router.replace(`/split/${split.id}/accept-future`);
    return null;
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          eyebrow="Payment request"
          title={split.title}
          subtitle={`From ${creator.name} · pay now from Checking`}
        />
        {error ? <Banner kind="error">{error}</Banner> : null}
        <StatusPill tone="warning">Needs your attention</StatusPill>
        <Card className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            You owe
          </p>
          <p className="mt-2 text-5xl font-bold tracking-tight">
            <Money cents={me.amountOwedCents} />
          </p>
          {split.items.length > 0 ? (
            <ul className="mt-6">
              {split.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between border-b border-line py-3 text-sm"
                >
                  <span>{item.description}</span>
                  <Money cents={item.amountCents} className="font-semibold" />
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-4 text-sm text-muted">
            Accepting pays now from your SoFi Checking (mock).
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <SecondaryButton href="/split">Not now</SecondaryButton>
            <PrimaryButton type="button" disabled={busy} onClick={pay}>
              {busy ? "Paying…" : "Accept & Pay"}
            </PrimaryButton>
          </div>
        </Card>
      </div>
    </SplitShell>
  );
}
