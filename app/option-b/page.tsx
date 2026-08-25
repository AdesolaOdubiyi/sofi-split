import Link from "next/link";
import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-b";

export default function OptionBHome() {
  const open = MOCK_SPLITS.filter((s) => s.category !== "cancelledOrDisputed");
  const archived = MOCK_SPLITS.filter((s) => s.category === "cancelledOrDisputed");

  return (
    <MockupShell direction="b">
      <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={BASE} />

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              SoFi Split
            </p>
            <h1 className="mt-1 text-[32px] font-bold tracking-tight">Your events</h1>
            <p className="mt-1 max-w-xl text-[15px] text-[var(--color-text-secondary)]">
              Trips, dinners, and shared costs — each event holds people, progress, and history.
            </p>
          </div>
          <PrimaryButton href={`${BASE}/create`}>New Split</PrimaryButton>
        </div>

        <div className="space-y-4">
          {open.map((split) => {
            const paidRatio =
              split.totalCents === 0
                ? 0
                : Math.round((split.paidCents / split.totalCents) * 100);
            return (
              <Link
                key={split.id}
                href={`${BASE}/detail/${split.id}`}
                className="block rounded-[24px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)] transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[20px] font-bold tracking-tight">{split.title}</h2>
                      {split.isFuture ? <StatusPill tone="info">Upcoming</StatusPill> : null}
                      {split.needsAction ? (
                        <StatusPill tone="warning">Needs you</StatusPill>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                      {split.merchant ?? "Shared expense"}
                      {split.dueDate ? ` · Due ${split.dueDate}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                      {split.owedToYouCents > 0
                        ? "Owed to you"
                        : split.youOweCents > 0
                          ? "You owe"
                          : "Total"}
                    </p>
                    <p className="money mt-0.5 text-[22px] font-bold">
                      <Money
                        cents={
                          split.owedToYouCents ||
                          split.youOweCents ||
                          split.totalCents
                        }
                      />
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-[12px] text-[var(--color-text-secondary)]">
                    <span>
                      {split.status === "settled"
                        ? "Fully settled"
                        : split.isFuture
                          ? "Scheduled"
                          : `${paidRatio}% collected`}
                    </span>
                    <span>
                      <Money cents={split.paidCents} /> / <Money cents={split.totalCents} />
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--color-neutral-soft)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)]"
                      style={{
                        width: `${split.status === "settled" ? 100 : Math.max(paidRatio, split.isFuture ? 8 : 0)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {split.participants.map((row) => (
                      <span key={row.personId} className="ring-2 ring-white rounded-full">
                        <Avatar initials={person(row.personId).initials} size="sm" />
                      </span>
                    ))}
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--color-link)]">
                    View event →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-10">
          <h3 className="mb-3 text-[14px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Cancelled
          </h3>
          {archived.map((split) => (
            <Link
              key={split.id}
              href={`${BASE}/detail/${split.id}`}
              className="mb-2 flex items-center justify-between rounded-[16px] bg-white/70 px-4 py-3 ring-1 ring-[var(--color-border)]"
            >
              <div>
                <p className="text-[14px] font-semibold text-[var(--color-text-secondary)]">
                  {split.title}
                </p>
                <p className="text-[12px] text-[var(--color-text-secondary)]">
                  History preserved · Auto-Pay invalidated
                </p>
              </div>
              <StatusPill tone="danger">Cancelled</StatusPill>
            </Link>
          ))}
        </div>
      </div>
    </MockupShell>
  );
}
