import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { Banner, CardTitle, Metric, PageHeader } from "@/components/ui";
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
    <MockupShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={`${BASE}/detail/${id}`} />

        <PageHeader
          eyebrow="Split event"
          title={split.title}
          subtitle={[
            `Total $${(split.totalCents / 100).toFixed(2)}`,
            split.dueDate ? `Due ${split.dueDate}` : null,
            split.note,
          ]
            .filter(Boolean)
            .join(" · ")}
          actions={
            <>
              <SecondaryButton href={BASE}>Back</SecondaryButton>
              {split.needsAction ? (
                <PrimaryButton href={`${BASE}/accept-future`}>
                  Take action
                </PrimaryButton>
              ) : null}
            </>
          }
        />

        <div className="mb-4 flex flex-wrap gap-2">
          {split.isFuture ? <StatusPill tone="info">Future</StatusPill> : null}
          {split.status === "partial" ? (
            <StatusPill tone="warning">Partially paid</StatusPill>
          ) : null}
          {split.status === "cancelled" ? (
            <StatusPill tone="danger">Cancelled</StatusPill>
          ) : null}
        </div>

        {split.id === "cava" && split.paidCents > 0 ? (
          <Banner kind="success">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Jordan paid <Money cents={4650} className="font-semibold" />. Put it
                in Checking, a Savings Vault, Invest, or Crypto — optional.
              </p>
              <PrimaryButton href={`${BASE}/grow`}>Put it to work</PrimaryButton>
            </div>
          </Banner>
        ) : null}

        <div className="mb-10 grid gap-8 border-b border-line pb-10 sm:grid-cols-3">
          <Metric label="Paid" value={<Money cents={split.paidCents} />} />
          <Metric label="Remaining" value={<Money cents={split.remainingCents} />} />
          <Metric
            label={split.owedToYouCents > 0 ? "Owed to you" : "You owe"}
            value={
              <Money cents={split.owedToYouCents || split.youOweCents} />
            }
          />
        </div>

        <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr]">
          <section>
            <CardTitle>Participants</CardTitle>
            <ul>
              {split.participants.map((row) => {
                const p = person(row.personId);
                return (
                  <li
                    key={row.personId}
                    className="flex items-center justify-between border-b border-line py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar initials={p.initials} />
                      <div>
                        <p className="text-sm font-semibold">{p.name}</p>
                        <p className="text-xs text-muted">{row.status}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Money cents={row.owedCents} className="text-sm font-semibold" />
                      <p className="text-xs text-muted">
                        Paid <Money cents={row.paidCents} />
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <CardTitle>Activity history</CardTitle>
            <p className="mb-6 text-sm text-muted">
              Immutable record — past actions are never erased.
            </p>
            <ol>
              {split.activity.map((event) => (
                <li key={event.id} className="flex gap-4 border-b border-line py-3.5">
                  <span className="mt-1.5 size-1.5 shrink-0 bg-accent" aria-hidden />
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">
                      {event.at}
                    </p>
                    <p className="mt-1 text-sm leading-snug">{event.text}</p>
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
