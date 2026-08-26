"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money } from "@/components/split/bits";
import { Banner, Card, CardTitle, PageHeader } from "@/components/ui";
import { createSplitApi } from "@/lib/api/client";
import {
  DEMO_FUTURE,
  DEMO_FUTURE_PARTICIPANTS,
  EXTERNAL_CONTACT_REF,
} from "@/lib/demo/transaction";
import { SourceType } from "@/domain/split/types";
import { encodeExternalPayToken } from "@/lib/external-pay-token";

/**
 * Simulates: member agrees to a shared future expense (Airbnb) before the
 * charge happens, sets each participant's share and a due date, and sends it.
 */
export default function SplitCreateFuturePage() {
  const router = useRouter();
  const [note, setNote] = useState<string>(DEMO_FUTURE.note);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const dueDate = new Date(DEMO_FUTURE.dueDateIso);

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const cookie = document.cookie
        .split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith("sofi_demo_persona="));
      const persona = cookie?.split("=")[1] ?? "user_1";
      if (persona !== "user_1") {
        throw new Error("Switch to Alex (top right) before sending.");
      }
      const explicitSharesCents = Object.fromEntries(
        DEMO_FUTURE_PARTICIPANTS.map((f) => [f.key, DEMO_FUTURE.shareCentsEach]),
      );
      const split = await createSplitApi({
        title: DEMO_FUTURE.title,
        source: SourceType.MANUAL,
        dueDate: dueDate.toISOString(),
        receiptImageRef: DEMO_FUTURE.receiptImageRef,
        note,
        items: [],
        participants: DEMO_FUTURE_PARTICIPANTS.map((f) =>
          f.sofi
            ? { userId: f.userId }
            : { externalContactRef: f.externalContactRef },
        ),
        explicitSharesCents,
      });
      const external = split.participants.find(
        (p) => p.externalContactRef === EXTERNAL_CONTACT_REF,
      );
      const token = external
        ? encodeExternalPayToken(split.id, external.id)
        : null;
      router.push(
        token
          ? `/split/${split.id}?ext=${encodeURIComponent(token)}`
          : `/split/${split.id}`,
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send");
      setBusy(false);
    }
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          title={DEMO_FUTURE.title}
          subtitle="Agree on a future expense now — nothing charges until the due date."
          actions={
            <>
              <SecondaryButton href="/split">Cancel</SecondaryButton>
              <PrimaryButton type="button" disabled={busy} onClick={send}>
                {busy ? "Sending…" : "Send requests"}
              </PrimaryButton>
            </>
          }
        />

        {error ? <Banner kind="error">{error}</Banner> : null}

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardTitle>Expense details</CardTitle>
            <div className="mt-3 flex items-center justify-between rounded-xl bg-paper px-3 py-2.5 text-sm">
              <span className="text-muted">Total</span>
              <Money cents={DEMO_FUTURE.totalCents} className="font-semibold" />
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl bg-paper px-3 py-2.5 text-sm">
              <span className="text-muted">Due date</span>
              <span className="font-semibold">
                {dueDate.toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-muted">
              Note
            </label>
            <textarea
              value={note ?? ""}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2 text-sm"
            />
          </Card>

          <Card>
            <CardTitle>Each person&apos;s share</CardTitle>
            <ul>
              {DEMO_FUTURE_PARTICIPANTS.map((f, i) => (
                <li
                  key={f.key}
                  className={[
                    "flex items-center justify-between py-3.5",
                    i < DEMO_FUTURE_PARTICIPANTS.length - 1
                      ? "border-b border-line"
                      : "",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2">
                    <Avatar initials={f.initials} />
                    <div>
                      <p className="text-sm font-semibold">
                        {f.name.split(" (")[0]}
                      </p>
                      <p className="text-xs text-muted">
                        {f.isYou
                          ? "You · On SoFi"
                          : f.sofi
                            ? "On SoFi"
                            : "Pays by link"}
                      </p>
                    </div>
                  </div>
                  <Money
                    cents={DEMO_FUTURE.shareCentsEach}
                    className="text-sm font-semibold"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-paper px-4 py-3">
              <span className="text-sm font-semibold">Total</span>
              <Money cents={DEMO_FUTURE.totalCents} className="text-2xl font-bold" />
            </div>
          </Card>
        </div>
      </div>
    </SplitShell>
  );
}
