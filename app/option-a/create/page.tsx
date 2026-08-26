import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { CREATE_DRAFT, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionACreate() {
  return (
    <MockupShell direction="a">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/create`} />
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-bold tracking-tight">Create Split</h1>
            <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">
              From transaction · assign items · reconcile to total
            </p>
          </div>
          <div className="flex gap-2">
            <SecondaryButton href={BASE}>Cancel</SecondaryButton>
            <PrimaryButton href={`${BASE}/review`}>Review &amp; Send</PrimaryButton>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Source
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Existing transaction", "Manual entry", "Receipt photo"].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    className={[
                      "rounded-full px-4 py-2 text-[13px] font-semibold",
                      i === 0
                        ? "bg-[var(--color-plus)] text-white"
                        : "bg-[var(--color-background)] text-[var(--color-text-primary)] ring-1 ring-[var(--color-border)]",
                    ].join(" ")}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-[12px] bg-[var(--color-background)] px-4 py-3">
                <p className="text-[15px] font-bold">{CREATE_DRAFT.title}</p>
                <p className="text-[13px] text-[var(--color-text-secondary)]">
                  {CREATE_DRAFT.source} · Total <Money cents={CREATE_DRAFT.totalCents} />
                </p>
              </div>
            </section>

            <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[16px] font-bold">Items</h2>
                <StatusPill tone="success">Reconciled to total</StatusPill>
              </div>
              <ul className="divide-y divide-[var(--color-divider)]">
                {CREATE_DRAFT.items.map((item) => (
                  <li key={item.description} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-[14px] font-semibold">{item.description}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {item.assignees.map((id) => {
                          const p = person(id);
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1 rounded-full bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-link)]"
                            >
                              <Avatar initials={p.initials} size="sm" />
                              {p.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <Money cents={item.amountCents} className="text-[14px] font-bold" />
                  </li>
                ))}
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[var(--color-border)] pt-3 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Tax</span>
                  <Money cents={CREATE_DRAFT.taxCents} className="font-semibold" />
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--color-text-secondary)]">Tip</span>
                  <Money cents={CREATE_DRAFT.tipCents} className="font-semibold" />
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
              <h2 className="text-[16px] font-bold">Participants</h2>
              <ul className="mt-3 space-y-3">
                {CREATE_DRAFT.participants.map((id) => {
                  const p = person(id);
                  const isExternal = id === "chris";
                  return (
                    <li key={id} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar initials={p.initials} />
                        <div className="min-w-0">
                          <span className="text-[14px] font-semibold">{p.name}</span>
                          {isExternal ? (
                            <p className="text-[11px] font-semibold text-[var(--color-warning)]">
                              Not on SoFi · invite link
                            </p>
                          ) : (
                            <p className="text-[11px] text-[var(--color-text-secondary)]">
                              SoFi member
                            </p>
                          )}
                        </div>
                      </div>
                      <Money
                        cents={CREATE_DRAFT.shares[id]}
                        className="text-[15px] font-bold"
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex justify-between border-t border-[var(--color-border)] pt-3">
                <span className="text-[14px] font-semibold">Total</span>
                <Money cents={CREATE_DRAFT.totalCents} className="text-[18px] font-bold" />
              </div>
            </section>

            <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
              <h2 className="text-[16px] font-bold">Share invite</h2>
              <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                Chris isn&apos;t on SoFi. Send a secure pay link (bank via Plaid-style
                connect or card). Soft CTA invites them to join SoFi for instant pay.
              </p>
              <div className="mt-3 rounded-[12px] bg-[var(--color-background)] px-3 py-2.5 font-mono text-[12px] text-[var(--color-text-secondary)]">
                sofi.app/pay/spl_cava_8k2
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <PrimaryButton href={`${BASE}/external-pay`}>
                  Preview external pay page
                </PrimaryButton>
                <SecondaryButton>Copy link</SecondaryButton>
              </div>
            </section>

            <section className="rounded-[16px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
              <h2 className="text-[16px] font-bold">Receipt &amp; note</h2>
              <div className="mt-3 flex h-28 items-center justify-center rounded-[12px] bg-[var(--color-background)] text-[13px] text-[var(--color-text-secondary)]">
                Receipt preview · cava.png
              </div>
              <p className="mt-3 text-[14px] text-[var(--color-text-secondary)]">
                {CREATE_DRAFT.note}
              </p>
            </section>
          </div>
        </div>
      </div>
    </MockupShell>
  );
}
