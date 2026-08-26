"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SplitShell, PrimaryButton, SecondaryButton } from "@/components/split/shell";
import { Avatar, Money, StatusPill } from "@/components/split/bits";
import { Banner, Card, CardTitle, PageHeader } from "@/components/ui";
import { createSplitApi } from "@/lib/api/client";
import {
  DEMO_FUTURE,
  DEMO_FRIENDS,
  DEMO_TRANSACTION,
  EXTERNAL_CONTACT_REF,
} from "@/lib/demo/transaction";
import { SourceType } from "@/domain/split/types";
import { allocateSplitShares } from "@/domain/split/calculations";
import { encodeExternalPayToken } from "@/lib/external-pay-token";
import { Suspense } from "react";

type AssigneesMap = Record<string, string[]>;

function emptyAssignees(): AssigneesMap {
  const map: AssigneesMap = {};
  for (const item of DEMO_TRANSACTION.items) {
    map[item.id] = [];
  }
  return map;
}

function demoAssignees(): AssigneesMap {
  const map: AssigneesMap = {};
  for (const item of DEMO_TRANSACTION.items) {
    map[item.id] = [...item.defaultAssignees];
  }
  return map;
}

function CreateImmediate() {
  const router = useRouter();
  const [receiptLoaded, setReceiptLoaded] = useState(false);
  const [assignees, setAssignees] = useState<AssigneesMap>(emptyAssignees);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"edit" | "review">("edit");

  const preview = useMemo(() => {
    if (!receiptLoaded) {
      return {
        shares: {} as Record<string, number>,
        totalCents: 0,
        ok: false,
        everyAssigned: false,
        error: null as string | null,
      };
    }
    try {
      const participantKeys = DEMO_FRIENDS.map((f) => f.key);
      const keyToFakeId = new Map<string, string>(
        participantKeys.map((k, i) => [k, `preview_${i}`]),
      );
      const result = allocateSplitShares({
        items: DEMO_TRANSACTION.items.map((item) => ({
          description: item.description,
          amountCents: item.amountCents,
          assignedParticipantIds: (assignees[item.id] ?? []).map(
            (k) => keyToFakeId.get(k)!,
          ),
        })),
        participantIds: participantKeys.map((k) => keyToFakeId.get(k)!),
        taxCents: DEMO_TRANSACTION.taxCents,
        tipCents: DEMO_TRANSACTION.tipCents,
      });
      const shares: Record<string, number> = {};
      participantKeys.forEach((k, i) => {
        shares[k] = result.shares[i]?.amountCents ?? 0;
      });
      const ok = result.totalCents === DEMO_TRANSACTION.totalCents;
      const everyAssigned = DEMO_TRANSACTION.items.every(
        (item) => (assignees[item.id] ?? []).length > 0,
      );
      return {
        shares,
        totalCents: result.totalCents,
        ok,
        everyAssigned,
        error: null as string | null,
      };
    } catch (e) {
      return {
        shares: {} as Record<string, number>,
        totalCents: 0,
        ok: false,
        everyAssigned: false,
        error: e instanceof Error ? e.message : "Invalid allocation",
      };
    }
  }, [assignees, receiptLoaded]);

  function loadReceipt() {
    setReceiptLoaded(true);
    setAssignees(emptyAssignees());
    setNote(DEMO_TRANSACTION.note);
    setStep("edit");
    setError(null);
  }

  function applyDemoAssignments() {
    setAssignees(demoAssignees());
  }

  function clearReceipt() {
    setReceiptLoaded(false);
    setAssignees(emptyAssignees());
    setNote("");
    setStep("edit");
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
        throw new Error(
          "Switch the header persona to Alex before sending — Act 1 requires Alex as creator.",
        );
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
      const qs = token ? `?ext=${encodeURIComponent(token)}` : "";
      router.push(`/split/${split.id}${qs}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
      setBusy(false);
    }
  }

  const canSend =
    receiptLoaded && preview.ok && preview.everyAssigned && !preview.error;

  if (!receiptLoaded) {
    return (
      <>
        <PageHeader
          eyebrow="Create"
          title="Split This"
          subtitle="Start empty — load a demo receipt when you're ready to assign."
          actions={<SecondaryButton href="/split">Back to tracker</SecondaryButton>}
        />
        <Card className="text-center">
          <p className="text-sm font-semibold text-ink">No receipt loaded</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Showcase the cold start: empty tracker → pull in a Cava purchase →
            assign people → send. One tap loads the controlled demo receipt
            (tax, tip, and friends stay fixed so shares reconcile).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <PrimaryButton type="button" onClick={loadReceipt}>
              Load demo receipt
            </PrimaryButton>
          </div>
          <p className="mt-4 text-xs text-muted">
            {DEMO_TRANSACTION.merchant} ·{" "}
            <Money cents={DEMO_TRANSACTION.totalCents} />
          </p>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Create"
        title="Split This"
        subtitle={`${DEMO_TRANSACTION.merchant} · assign items, then send.`}
        actions={
          step === "edit" ? (
            <>
              <SecondaryButton type="button" onClick={clearReceipt}>
                Clear
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={!canSend}
                onClick={() => setStep("review")}
              >
                Review
              </PrimaryButton>
            </>
          ) : (
            <>
              <SecondaryButton type="button" onClick={() => setStep("edit")}>
                Edit
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={!canSend || busy}
                onClick={send}
              >
                {busy ? "Sending…" : "Send requests"}
              </PrimaryButton>
            </>
          )
        }
      />

      {error ? <Banner kind="error">{error}</Banner> : null}
      {preview.error ? <Banner kind="warning">{preview.error}</Banner> : null}

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-line bg-accent-soft px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-accent-deep">
          Demo as <strong>Alex</strong>. Assign each item (include a shared
          sides split), or apply the recommended assignments.
        </p>
        {step === "edit" ? (
          <PrimaryButton type="button" onClick={applyDemoAssignments}>
            Apply demo assignments
          </PrimaryButton>
        ) : null}
      </div>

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
                <div className="flex items-start justify-between gap-3">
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
                        disabled={step === "review"}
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

        <div className="space-y-6">
          <Card>
            <CardTitle>Participants</CardTitle>
            <ul>
              {DEMO_FRIENDS.map((f, i) => (
                <li
                  key={f.key}
                  className={[
                    "flex items-center justify-between gap-2 py-3.5",
                    i < DEMO_FRIENDS.length - 1 ? "border-b border-line" : "",
                  ].join(" ")}
                >
                  <div className="flex items-center gap-2">
                    <Avatar initials={f.initials} />
                    <div>
                      <p className="text-sm font-semibold">{f.name}</p>
                      <p
                        className={`text-xs ${f.sofi ? "text-muted" : "text-warn"}`}
                      >
                        {f.sofi ? "SoFi member" : "External · pay link"}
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
            <div className="mt-4 flex justify-between rounded-xl bg-paper px-4 py-3">
              <span className="text-sm font-semibold">Total</span>
              <div className="text-right">
                <Money
                  cents={preview.totalCents}
                  className="text-2xl font-bold tracking-tight"
                />
                {preview.everyAssigned && preview.ok ? (
                  <StatusPill tone="success">Reconciled</StatusPill>
                ) : (
                  <StatusPill tone="warning">Assign all items</StatusPill>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <CardTitle>Note</CardTitle>
            <textarea
              value={note}
              disabled={step === "review"}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-20 rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm"
            />
          </Card>
        </div>
      </div>
    </>
  );
}

function CreateFuture() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const shares: Record<string, number> = {};
      for (const id of DEMO_FUTURE.participantUserIds) {
        shares[id] = DEMO_FUTURE.shareCentsEach;
      }
      const split = await createSplitApi({
        title: DEMO_FUTURE.title,
        source: SourceType.MANUAL,
        dueDate: DEMO_FUTURE.dueDateIso,
        note: DEMO_FUTURE.note,
        receiptImageRef: DEMO_FUTURE.receiptImageRef,
        explicitSharesCents: shares,
        items: [],
        participants: DEMO_FUTURE.participantUserIds.map((userId) => ({
          userId,
        })),
      });
      router.push(`/split/${split.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
      setBusy(false);
    }
  }

  if (!loaded) {
    return (
      <>
        <PageHeader
          eyebrow="Future"
          title="Create upcoming expense"
          subtitle="Start empty — load the Airbnb template when you're ready."
          actions={<SecondaryButton href="/split">Back to tracker</SecondaryButton>}
        />
        <Card className="text-center">
          <p className="text-sm font-semibold text-ink">No future expense loaded</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Act 4 starts blank. Load a controlled Airbnb template (even split,
            due date, Jordan / Chris / Sam) so the walk stays on time.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <PrimaryButton type="button" onClick={() => setLoaded(true)}>
              Load Airbnb template
            </PrimaryButton>
          </div>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Future"
        title="Create upcoming expense"
        subtitle="Participants will choose Auto-Pay or Pay Later."
        actions={
          <>
            <SecondaryButton type="button" onClick={() => setLoaded(false)}>
              Clear
            </SecondaryButton>
            <PrimaryButton type="button" disabled={busy} onClick={send}>
              {busy ? "Creating…" : "Send future requests"}
            </PrimaryButton>
          </>
        }
      />
      {error ? <Banner kind="error">{error}</Banner> : null}
      <Card>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Template
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">
          {DEMO_FUTURE.title}
        </h2>
        <p className="mt-2 text-sm text-muted">{DEMO_FUTURE.note}</p>
        <p className="mt-4 text-4xl font-bold tracking-tight">
          <Money cents={DEMO_FUTURE.totalCents} />
        </p>
        <p className="mt-2 text-sm text-muted">
          Due {new Date(DEMO_FUTURE.dueDateIso).toLocaleDateString()} ·{" "}
          <Money cents={DEMO_FUTURE.shareCentsEach} /> each · Jordan, Chris, Sam
        </p>
      </Card>
    </>
  );
}

function CreateInner() {
  const params = useSearchParams();
  const mode = params.get("mode");
  return mode === "future" ? <CreateFuture /> : <CreateImmediate />;
}

export default function SplitCreatePage() {
  return (
    <SplitShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <CreateInner />
        </Suspense>
      </div>
    </SplitShell>
  );
}
