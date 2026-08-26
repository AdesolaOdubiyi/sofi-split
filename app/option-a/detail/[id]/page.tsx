import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";
import { notFound } from "next/navigation";

const BASE = "/option-a";

export default async function OptionADetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const split = MOCK_SPLITS.find((s) => s.id === id);
  if (!split) notFound();

  return (
    <MockupShell direction="a">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/detail/${id}`} />

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[28px] font-bold tracking-tight">{split.title}</h1>
              {split.isFuture ? <StatusPill tone="info">Future</StatusPill> : null}
              {split.status === "partial" ? (
                <StatusPill tone="warning">Partially paid</StatusPill>
              ) : null}
              {split.status === "cancelled" ? (
                <StatusPill tone="danger">Cancelled</StatusPill>
              ) : null}
            </div>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              Total <Money cents={split.totalCents} />
              {split.dueDate ? ` · Due ${split.dueDate}` : ""}
              {split.note ? ` · ${split.note}` : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <SecondaryButton href={BASE}>Back</SecondaryButton>
            {split.needsAction ? (
              <PrimaryButton href={`${BASE}/accept-future`}>Take action</PrimaryButton>
            ) : null}
          </div>
        </div>

        {split.id === "cava" && split.paidCents > 0 ? (
          <div className="mb-4 flex flex-col gap-3 rounded-[16px] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[13px] font-bold text-[var(--color-success)]">
                You received money back
              </p>
              <p className="mt-0.5 text-[14px] text-[var(--color-text-primary)]">
                Jordan paid <Money cents={4650} />. Choose Checking, a Savings Vault,
                Invest, or Crypto — optional SoFi money loop.
              </p>
            </div>
            <PrimaryButton href={`${BASE}/grow`}>Put it to work</PrimaryButton>
          </div>
        ) : null}

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <Metric label="Paid" cents={split.paidCents} />
          <Metric label="Remaining" cents={split.remainingCents} />
          <Metric
            label={split.owedToYouCents > 0 ? "Owed to you" : "You owe"}
            cents={split.owedToYouCents || split.youOweCents}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <h2 className="text-[16px] font-bold">Participants</h2>
            <ul className="mt-3 divide-y divide-[var(--color-divider)]">
              {split.participants.map((row) => {
                const p = person(row.personId);
                return (
                  <li key={row.personId} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={p.initials} />
                      <div>
                        <p className="text-[14px] font-semibold">{p.name}</p>
                        <p className="text-[12px] text-[var(--color-text-secondary)]">
                          {row.status}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Money cents={row.owedCents} className="text-[14px] font-bold" />
                      <p className="text-[12px] text-[var(--color-text-secondary)]">
                        Paid <Money cents={row.paidCents} />
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <h2 className="text-[16px] font-bold">Activity history</h2>
            <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
              Immutable record — past actions are never erased.
            </p>
            <ol className="mt-4 space-y-4">
              {split.activity.map((event, i) => (
                <li key={event.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]" />
                    {i < split.activity.length - 1 ? (
                      <span className="mt-1 w-px flex-1 bg-[var(--color-border)]" />
                    ) : null}
                  </div>
                  <div className="pb-2">
                    <p className="text-[13px] font-semibold text-[var(--color-text-secondary)]">
                      {event.at}
                    </p>
                    <p className="mt-0.5 text-[14px] leading-snug">{event.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </MockupShell>
  );
}

function Metric({ label, cents }: { label: string; cents: number }) {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
      <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
        {label}
      </p>
      <p className="money mt-1 text-[24px] font-bold">
        <Money cents={cents} />
      </p>
    </div>
  );
}
