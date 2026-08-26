"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, CardTitle, PageHeader } from "@/components/ui";
import { createSplitApi } from "@/lib/api/client";
import {
  DEMO_FRIENDS,
  DEMO_TRANSACTION,
  EXTERNAL_CONTACT_REF,
} from "@/lib/demo/transaction";
import { SourceType } from "@/domain/split/types";
import { allocateSplitShares } from "@/domain/split/calculations";
import { encodeExternalPayToken } from "@/lib/external-pay-token";

type AssigneesMap = Record<string, string[]>;

function demoAssignees(): AssigneesMap {
  const map: AssigneesMap = {};
  for (const item of DEMO_TRANSACTION.items) {
    map[item.id] = [...item.defaultAssignees];
  }
  return map;
}

/**
 * Judge story — Act 1 (Alex):
 * Empty canvas → one tap loads Cava dinner with Jordan + Maya assigned → Send.
 */
export default function SplitCreatePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [assignees, setAssignees] = useState<AssigneesMap>(demoAssignees);
  const [note, setNote] = useState(DEMO_TRANSACTION.note);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => {
    if (!ready) {
      return { shares: {} as Record<string, number>, totalCents: 0, ok: false };
    }
    try {
      const keys = DEMO_FRIENDS.map((f) => f.key);
      const idMap = new Map<string, string>(keys.map((k, i) => [k, `p${i}`]));
      const result = allocateSplitShares({
        items: DEMO_TRANSACTION.items.map((item) => ({
          description: item.description,
          amountCents: item.amountCents,
          assignedParticipantIds: (assignees[item.id] ?? []).map(
            (k) => idMap.get(k)!,
          ),
        })),
        participantIds: keys.map((k) => idMap.get(k)!),
        taxCents: DEMO_TRANSACTION.taxCents,
        tipCents: DEMO_TRANSACTION.tipCents,
      });
      const shares: Record<string, number> = {};
      keys.forEach((k, i) => {
        shares[k] = result.shares[i]?.amountCents ?? 0;
      });
      const everyAssigned = DEMO_TRANSACTION.items.every(
        (item) => (assignees[item.id] ?? []).length > 0,
      );
      return {
        shares,
        totalCents: result.totalCents,
        ok: everyAssigned && result.totalCents === DEMO_TRANSACTION.totalCents,
      };
    } catch {
      return { shares: {} as Record<string, number>, totalCents: 0, ok: false };
    }
  }, [assignees, ready]);

  function startDinner() {
    setAssignees(demoAssignees());
    setNote(DEMO_TRANSACTION.note);
    setReady(true);
    setError(null);
  }

  function toggleAssignee(itemId: string, key: string) {
    setAssignees((prev) => {
      const current = prev[itemId] ?? [];
      const next = current.includes(key)
        ? current.filter((k) => k !== key)
        : [...current, key];
      return { ...prev, [itemId]: next };
    });
  }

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
      const split = await createSplitApi({
        title: DEMO_TRANSACTION.title,
        source: SourceType.TRANSACTION,
        sourceTransactionId: DEMO_TRANSACTION.id,
        expectedTotalCents: DEMO_TRANSACTION.totalCents,
        receiptImageRef: DEMO_TRANSACTION.receiptImageRef,
        note,
        taxCents: DEMO_TRANSACTION.taxCents,
        tipCents: DEMO_TRANSACTION.tipCents,
        items: DEMO_TRANSACTION.items.map((item) => ({
          description: item.description,
          amountCents: item.amountCents,
          assignedUserIds: assignees[item.id] ?? [],
        })),
        participants: DEMO_FRIENDS.map((f) =>
          f.sofi
            ? { userId: f.userId }
            : { externalContactRef: f.externalContactRef },
        ),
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

  if (!ready) {
    return (
      <SplitShell>
        <div className="mx-auto max-w-xl px-6 py-12 lg:px-10">
          <PageHeader
            title="New split"
            subtitle="Split a purchase with friends on SoFi."
          />
          <Card>
            <p className="text-sm font-semibold">{DEMO_TRANSACTION.merchant}</p>
            <p className="mt-1 text-sm text-muted">
              <Money cents={DEMO_TRANSACTION.totalCents} /> · Jordan (SoFi) and
              Maya (invite link)
            </p>
            <div className="mt-6">
              <PrimaryButton type="button" className="w-full" onClick={startDinner}>
                Start this split
              </PrimaryButton>
            </div>
          </Card>
        </div>
      </SplitShell>
    );
  }

  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          title={DEMO_TRANSACTION.title}
          subtitle={`${DEMO_TRANSACTION.merchant} · confirm who’s on each item, then send.`}
          actions={
            <>
              <SecondaryButton type="button" onClick={() => setReady(false)}>
                Back
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={!preview.ok || busy}
                onClick={send}
              >
                {busy ? "Sending…" : "Send requests"}
              </PrimaryButton>
            </>
          }
        />

        {error ? <Banner kind="error">{error}</Banner> : null}

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardTitle>Items</CardTitle>
            <ul>
              {DEMO_TRANSACTION.items.map((item, i) => (
                <li
                  key={item.id}
                  className={[
                    "py-3.5",
                    i < DEMO_TRANSACTION.items.length - 1
                      ? "border-b border-line"
                      : "",
                  ].join(" ")}
                >
                  <div className="flex justify-between gap-3">
                    <p className="text-sm font-semibold">{item.description}</p>
                    <Money
                      cents={item.amountCents}
                      className="text-sm font-semibold"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DEMO_FRIENDS.map((f) => {
                      const on = (assignees[item.id] ?? []).includes(f.key);
                      return (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => toggleAssignee(item.id, f.key)}
                          className={[
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                            on
                              ? "bg-accent text-white"
                              : "border border-line bg-white text-muted",
                          ].join(" ")}
                        >
                          <Avatar initials={f.initials} size="sm" />
                          {f.name.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between rounded-xl bg-paper px-3 py-2.5">
                <span className="text-muted">Tax</span>
                <Money
                  cents={DEMO_TRANSACTION.taxCents}
                  className="font-semibold"
                />
              </div>
              <div className="flex justify-between rounded-xl bg-paper px-3 py-2.5">
                <span className="text-muted">Tip</span>
                <Money
                  cents={DEMO_TRANSACTION.tipCents}
                  className="font-semibold"
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Who pays you back</CardTitle>
            <ul>
              {DEMO_FRIENDS.map((f, i) => (
                <li
                  key={f.key}
                  className={[
                    "flex items-center justify-between py-3.5",
                    i < DEMO_FRIENDS.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2">
                    <Avatar initials={f.initials} />
                    <div>
                      <p className="text-sm font-semibold">
                        {f.name.split(" (")[0]}
                      </p>
                      <p className="text-xs text-muted">
                        {f.sofi ? "On SoFi" : "Pays by link"}
                      </p>
                    </div>
                  </div>
                  <Money
                    cents={preview.shares[f.key] ?? 0}
                    className="text-sm font-semibold"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-paper px-4 py-3">
              <span className="text-sm font-semibold">Total</span>
              <div className="flex items-center gap-2">
                <Money
                  cents={preview.totalCents}
                  className="text-2xl font-bold"
                />
                {preview.ok ? (
                  <StatusPill tone="success">Ready</StatusPill>
                ) : null}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </SplitShell>
  );
}
