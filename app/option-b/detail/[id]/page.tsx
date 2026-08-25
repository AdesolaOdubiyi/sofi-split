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

const BASE = "/option-b";

export default async function OptionBDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const split = MOCK_SPLITS.find((s) => s.id === id);
  if (!split) notFound();

  return (
    <MockupShell direction="b">
      <div className="mx-auto max-w-[800px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/detail/${id}`} />

        <header className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[32px] font-bold tracking-tight">{split.title}</h1>
            {split.isFuture ? <StatusPill tone="info">Upcoming</StatusPill> : null}
          </div>
          <p className="mt-2 text-[15px] text-[var(--color-text-secondary)]">
            {split.note ?? split.merchant ?? "Shared expense"}
            {split.dueDate ? ` · Due ${split.dueDate}` : ""}
          </p>
        </header>

        {/* Timeline-first layout */}
        <section className="mb-6 rounded-[24px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <h2 className="text-[16px] font-bold">What happened</h2>
          <ol className="mt-5 space-y-5">
            {split.activity.map((event, i) => (
              <li key={event.id} className="relative flex gap-4 pl-2">
                <div className="flex flex-col items-center">
                  <span className="h-3 w-3 rounded-full bg-[var(--color-hero)] ring-4 ring-[var(--color-primary-soft)]" />
                  {i < split.activity.length - 1 ? (
                    <span className="mt-1 w-0.5 flex-1 bg-[var(--color-border)]" />
                  ) : null}
                </div>
                <div className="pb-2">
                  <p className="text-[12px] font-semibold text-[var(--color-text-secondary)]">
                    {event.at}
                  </p>
                  <p className="mt-1 text-[15px] leading-snug font-medium">{event.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-[24px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-[16px] font-bold">People in this event</h2>
            <p className="money text-[18px] font-bold">
              <Money cents={split.totalCents} />
            </p>
          </div>
          <ul className="space-y-3">
            {split.participants.map((row) => {
              const p = person(row.personId);
              return (
                <li
                  key={row.personId}
                  className="flex items-center justify-between rounded-[16px] bg-[var(--color-background)] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar initials={p.initials} />
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-[12px] text-[var(--color-text-secondary)]">
                        {row.status}
                      </p>
                    </div>
                  </div>
                  <Money cents={row.owedCents} className="font-bold" />
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-6 flex gap-2">
          <SecondaryButton href={BASE}>All events</SecondaryButton>
          {split.needsAction ? (
            <PrimaryButton href={`${BASE}/accept-future`}>Respond</PrimaryButton>
          ) : null}
        </div>
      </div>
    </MockupShell>
  );
}
