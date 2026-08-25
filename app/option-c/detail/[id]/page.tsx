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

const BASE = "/option-c";

export default async function OptionCDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const split = MOCK_SPLITS.find((s) => s.id === id);
  if (!split) notFound();

  const nextAction = split.needsAction
    ? split.actionLabel
    : split.status === "partial"
      ? "Waiting on others"
      : null;

  return (
    <MockupShell direction="c">
      <div className="mx-auto max-w-[640px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/detail/${id}`} />

        <div className="mb-5">
          <h1 className="text-[28px] font-bold tracking-tight">{split.title}</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            <Money cents={split.totalCents} />
            {split.dueDate ? ` · Due ${split.dueDate}` : ""}
          </p>
        </div>

        {nextAction ? (
          <div className="mb-5 rounded-[14px] bg-[var(--color-warning-soft)] px-4 py-3">
            <p className="text-[13px] font-bold text-[var(--color-warning)]">Next step</p>
            <p className="mt-0.5 text-[14px] font-semibold">{nextAction}</p>
            {split.needsAction ? (
              <div className="mt-3">
                <PrimaryButton
                  href={
                    split.isFuture ? `${BASE}/accept-future` : `${BASE}/review`
                  }
                >
                  {split.actionLabel}
                </PrimaryButton>
              </div>
            ) : null}
          </div>
        ) : null}

        <section className="mb-4 rounded-[16px] bg-white p-5 ring-1 ring-[var(--color-border)]">
          <h2 className="text-[15px] font-bold">People</h2>
          <ul className="mt-3 space-y-3">
            {split.participants.map((row) => {
              const p = person(row.personId);
              return (
                <li key={row.personId} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar initials={p.initials} size="sm" />
                    <div>
                      <p className="text-[14px] font-semibold">{p.name}</p>
                      <p className="text-[12px] text-[var(--color-text-secondary)]">
                        {row.status}
                      </p>
                    </div>
                  </div>
                  <Money cents={row.owedCents} className="text-[14px] font-bold" />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-[16px] bg-white p-5 ring-1 ring-[var(--color-border)]">
          <h2 className="text-[15px] font-bold">Activity</h2>
          <ul className="mt-3 space-y-3">
            {[...split.activity].reverse().map((event) => (
              <li key={event.id}>
                <p className="text-[12px] font-semibold text-[var(--color-text-secondary)]">
                  {event.at}
                </p>
                <p className="text-[14px]">{event.text}</p>
              </li>
            ))}
          </ul>
          {split.status === "cancelled" ? (
            <div className="mt-4">
              <StatusPill tone="danger">Cancelled · history kept</StatusPill>
            </div>
          ) : null}
        </section>

        <div className="mt-6">
          <SecondaryButton href={BASE}>Back to tasks</SecondaryButton>
        </div>
      </div>
    </MockupShell>
  );
}
