"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, CardTitle, PageHeader } from "@/components/ui";
import { fetchSplit, setGrowDestinationApi } from "@/lib/api/client";
import {
  DEMO_PERSONA_COOKIE,
  isSeedUserId,
} from "@/infrastructure/auth/current-user";
import { PayoutMethod, type SplitEvent } from "@/domain/split/types";
import { Bitcoin, Landmark, LineChart, PiggyBank, Wallet } from "lucide-react";

const DESTINATIONS = [
  {
    id: PayoutMethod.CHECKING,
    title: "Keep in Checking",
    subtitle: "Available to spend · FDIC insured via SoFi Bank",
    icon: Wallet,
  },
  {
    id: PayoutMethod.SAVINGS,
    title: "Move to a Savings Vault",
    subtitle: "High-yield Savings · goal Vaults · Autopilot-ready",
    icon: PiggyBank,
    recommended: true,
  },
  {
    id: PayoutMethod.INVEST,
    title: "Put it in Invest",
    subtitle: "Stocks & ETFs from $1 · Active or automated investing",
    icon: LineChart,
  },
  {
    id: PayoutMethod.CRYPTO,
    title: "Buy Crypto",
    subtitle: "Bitcoin, Ethereum, and 25+ coins in SoFi Crypto",
    icon: Bitcoin,
  },
  {
    id: PayoutMethod.CREDIT_PAYOFF,
    title: "Pay toward credit",
    subtitle: "Apply to SoFi Credit Card or loan payoff",
    icon: Landmark,
  },
] as const;

function currentPersona(): string {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
  const value = match?.split("=")[1];
  return value && isSeedUserId(value) ? value : "user_1";
}

export default function GrowPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [split, setSplit] = useState<SplitEvent | null>(null);
  const [method, setMethod] = useState<PayoutMethod>(PayoutMethod.SAVINGS);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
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
      await setGrowDestinationApi(params.id, method);
      router.push(`/split/${params.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save destination");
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

  const received = split.participants.reduce((s, p) => s + p.amountPaidCents, 0);

  if (userId !== split.creatorId) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="warning">
            Grow is for the SoFi member who received the reimbursement. Switch to{" "}
            {split.creatorId === "user_1" ? "Alex" : "the creator"} in the header.
          </Banner>
          <SecondaryButton href={`/split/${split.id}`}>Back</SecondaryButton>
        </div>
      </SplitShell>
    );
  }

  if (received <= 0) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-3xl px-6 py-12">
          <Banner kind="warning">
            No reimbursements have landed yet. Have a SoFi friend Accept &amp; Pay first.
          </Banner>
          <SecondaryButton href="/split">Tracker</SecondaryButton>
        </div>
      </SplitShell>
    );
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          eyebrow="Money received"
          title="Where should it go?"
          subtitle={`${split.title} · SoFi lets you route reimbursements into Checking, Vaults, Invest, or Crypto.`}
        />
        {error ? <Banner kind="error">{error}</Banner> : null}
        <Card className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Amount received
          </p>
          <p className="mt-2 text-5xl font-bold tracking-tight text-accent">
            <Money cents={received} />
          </p>
        </Card>
        <Card className="!p-0 overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <CardTitle>Destinations</CardTitle>
          </div>
          <ul>
            {DESTINATIONS.map((dest, i) => {
              const Icon = dest.icon;
              const selected = method === dest.id;
              return (
                <li key={dest.id}>
                  <button
                    type="button"
                    onClick={() => setMethod(dest.id)}
                    className={[
                      "flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-accent-soft/50",
                      selected ? "bg-accent-soft/40" : "",
                      i < DESTINATIONS.length - 1 ? "border-b border-line" : "",
                    ].join(" ")}
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{dest.title}</span>
                        {"recommended" in dest && dest.recommended ? (
                          <StatusPill tone="info">Suggested</StatusPill>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {dest.subtitle}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        <div className="mt-8 flex flex-wrap gap-2">
          <PrimaryButton type="button" disabled={busy} onClick={confirm}>
            {busy ? "Saving…" : "Confirm destination"}
          </PrimaryButton>
          <SecondaryButton href={`/split/${split.id}`}>Skip for now</SecondaryButton>
        </div>
      </div>
    </SplitShell>
  );
}
