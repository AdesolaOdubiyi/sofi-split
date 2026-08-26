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
 * Simulates: member picks a recent Checking purchase → receipt + friends
 * prefilled → review/tweak assignments → send payment requests.
 */
export default function SplitCreatePage() {
  const router = useRouter();
  const [assignees, setAssignees] = useState<AssigneesMap>(demoAssignees);
  const [note, setNote] = useState(DEMO_TRANSACTION.note);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => {
    const keys = DEMO_FRIENDS.map((f) => f.key);
    const emptyShares = Object.fromEntries(keys.map((k) => [k, 0])) as Record<
      string,
      number
    >;

    const assignedItems = DEMO_TRANSACTION.items.filter(
      (item) => (assignees[item.id] ?? []).length > 0,
    );
    const everyAssigned =
      assignedItems.length === DEMO_TRANSACTION.items.length;

    if (assignedItems.length === 0) {
      return {
        shares: emptyShares,
        totalCents: 0,
        ok: false,
        missing: DEMO_TRANSACTION.items.length,
      };
    }

    try {
      const idMap = new Map<string, string>(keys.map((k, i) => [k, `p${i}`]));
      const fullItemSubtotal = DEMO_TRANSACTION.items.reduce(
        (s, i) => s + i.amountCents,
        0,
      );
      const assignedSubtotal = assignedItems.reduce(
        (s, i) => s + i.amountCents,
        0,
      );
      // Preview: scale tax/tip to the assigned portion so totals stay sensible
      // while some items are still unassigned.
      const taxCents = everyAssigned
        ? DEMO_TRANSACTION.taxCents
        : Math.round(
            (DEMO_TRANSACTION.taxCents * assignedSubtotal) / fullItemSubtotal,
          );
      const tipCents = everyAssigned
        ? DEMO_TRANSACTION.tipCents
        : Math.round(
            (DEMO_TRANSACTION.tipCents * assignedSubtotal) / fullItemSubtotal,
          );

      const result = allocateSplitShares({
        items: assignedItems.map((item) => ({
          description: item.description,
          amountCents: item.amountCents,
          assignedParticipantIds: (assignees[item.id] ?? []).map(
            (k) => idMap.get(k)!,
          ),
        })),
        participantIds: keys.map((k) => idMap.get(k)!),
        taxCents,
        tipCents,
      });

      const shares: Record<string, number> = { ...emptyShares };
      keys.forEach((k, i) => {
        shares[k] = result.shares[i]?.amountCents ?? 0;
      });

      return {
        shares,
        totalCents: result.totalCents,
        ok: everyAssigned && result.totalCents === DEMO_TRANSACTION.totalCents,
        missing: DEMO_TRANSACTION.items.length - assignedItems.length,
      };
    } catch {
      return {
        shares: emptyShares,
        totalCents: 0,
        ok: false,
        missing: DEMO_TRANSACTION.items.length - assignedItems.length,
      };
    }
  }, [assignees]);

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

  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <PageHeader
          title={DEMO_TRANSACTION.title}
          subtitle={`From Checking · ${DEMO_TRANSACTION.merchant} · confirm who’s on each item, then send.`}
          actions={
            <>
              <SecondaryButton href="/split">Cancel</SecondaryButton>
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

        <p className="mb-6 text-sm text-muted">
          Pulled from your recent Checking activity. Tax and tip are split
          automatically; tweak who ordered what if you want.
        </p>

        {error ? <Banner kind="error">{error}</Banner> : null}
        {preview.missing > 0 ? (
          <Banner kind="warning">
            Assign someone to every item before sending ({preview.missing} left).
            Shares update as you tap names.
          </Banner>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <CardTitle>Receipt items</CardTitle>
            <ul>
              {DEMO_TRANSACTION.items.map((item, i) => {
                const assigned = assignees[item.id] ?? [];
                const needsPerson = assigned.length === 0;
                return (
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
                    <p className="text-sm font-semibold">
                      {item.description}
                      {needsPerson ? (
                        <span className="ml-2 text-xs font-semibold text-warn">
                          Needs someone
                        </span>
                      ) : null}
                    </p>
                    <Money
                      cents={item.amountCents}
                      className="text-sm font-semibold"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DEMO_FRIENDS.map((f) => {
                      const on = assigned.includes(f.key);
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
                );
              })}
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
