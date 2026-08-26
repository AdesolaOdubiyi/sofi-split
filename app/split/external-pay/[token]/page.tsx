"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PrimaryButton } from "@/components/ui";
import { Money, StatusPill } from "@/components/split/bits";
import { Banner, Card } from "@/components/ui";
import {
  fetchExternalPay,
  payExternalApi,
  type ExternalPayView,
} from "@/lib/api/client";
import { Building2, Lock, ShieldCheck } from "lucide-react";
import { ParticipantStatus } from "@/domain/split/types";

export default function ExternalPayPage() {
  const params = useParams<{ token: string }>();
  const [view, setView] = useState<ExternalPayView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [method, setMethod] = useState<"bank" | "card">("bank");

  const load = useCallback(async () => {
    try {
      const data = await fetchExternalPay(params.token);
      setView(data);
      if (data.participant.status === ParticipantStatus.SETTLED) setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid link");
    }
  }, [params.token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      await payExternalApi(params.token);
      setDone(true);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
      setBusy(false);
    }
  }

  if (error && !view) {
    return (
      <div className="min-h-screen bg-paper px-6 py-16 text-ink">
        <div className="mx-auto max-w-xl">
          <Banner kind="error">{error}</Banner>
        </div>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="min-h-screen bg-paper px-6 py-16 text-ink">
        <p className="text-center text-sm text-muted">Loading pay link…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-accent">SoFi</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              Split · Pay
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-deep">
            <Lock className="h-3.5 w-3.5" />
            Encrypted
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-6 py-10">
        {error ? <Banner kind="error">{error}</Banner> : null}

        <Card>
          <StatusPill tone={done ? "success" : "warning"}>
            {done ? "Paid" : "Payment request"}
          </StatusPill>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {done ? "You're all set" : "You're asked to pay"}{" "}
            <span className="text-accent">
              <Money cents={view.participant.amountOwedCents} />
            </span>
          </h1>
          <p className="mt-3 text-lg font-semibold">{view.split.title}</p>
          {view.split.note ? (
            <p className="mt-2 text-sm text-muted">{view.split.note}</p>
          ) : null}

          {view.split.items.length > 0 ? (
            <ul className="mt-6">
              {view.split.items.map((item) => (
                <li
                  key={item.id}
                  className="flex justify-between border-b border-line py-3.5 text-sm"
                >
                  <span>{item.description}</span>
                  <Money cents={item.amountCents} className="font-semibold" />
                </li>
              ))}
            </ul>
          ) : null}
        </Card>

        {!done ? (
          <Card className="mt-6">
            <h2 className="text-xl font-bold tracking-tight">
              Pay without a SoFi account
            </h2>
            <p className="mt-2 text-sm text-muted">
              Mock bank connect or card — no real money moves.
            </p>
            <button
              type="button"
              onClick={() => setMethod("bank")}
              className={[
                "mt-5 flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left",
                method === "bank"
                  ? "border-accent bg-accent-soft/40"
                  : "border-line hover:border-accent",
              ].join(" ")}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
                <Building2 className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">Pay with bank</span>
                <span className="block text-xs text-muted">
                  Instant ACH via secure bank link
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMethod("card")}
              className={[
                "mt-2 flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left",
                method === "card"
                  ? "border-accent bg-accent-soft/40"
                  : "border-line hover:border-accent",
              ].join(" ")}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">Pay with card</span>
                <span className="block text-xs text-muted">
                  Debit or credit · processing fee may apply
                </span>
              </span>
            </button>
            <div className="mt-5">
              <PrimaryButton
                type="button"
                className="w-full"
                disabled={busy}
                onClick={pay}
              >
                {busy
                  ? "Paying…"
                  : (
                    <>
                      Continue to pay{" "}
                      <Money cents={view.participant.amountOwedCents} />
                    </>
                  )}
              </PrimaryButton>
            </div>
          </Card>
        ) : (
          <Banner kind="success">
            Payment recorded. The SoFi host&apos;s tracker will update — no Grow on
            this page.
          </Banner>
        )}

        <Banner kind="success">
          <p className="font-semibold">Have SoFi? Pay instantly — no bank linking.</p>
          <p className="mt-1 opacity-90">
            Create a free SoFi account for seamless Split payments. Soft CTA only —
            this external path never offers Grow.
          </p>
          <div className="mt-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-deep"
            >
              Create SoFi account
            </Link>
          </div>
        </Banner>
      </main>
    </div>
  );
}
