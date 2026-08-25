import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { CREATE_DRAFT, MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionAReview() {
  const incoming = MOCK_SPLITS.find((s) => s.id === "uber")!;

  return (
    <MockupShell direction="a">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/review`} />

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Creator review */}
          <section className="rounded-[16px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <StatusPill tone="info">Before you send</StatusPill>
            <h1 className="mt-3 text-[24px] font-bold">{CREATE_DRAFT.title}</h1>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              Confirm each person&apos;s share, tax/tip, and receipt.
            </p>

            <div className="mt-5 space-y-3">
              {CREATE_DRAFT.participants.map((id) => {
                const p = person(id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between rounded-[12px] bg-[var(--color-background)] px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar initials={p.initials} />
                      <span className="font-semibold">{p.name}</span>
                    </div>
                    <Money cents={CREATE_DRAFT.shares[id]} className="text-[16px] font-bold" />
                  </div>
                );
              })}
            </div>

            <dl className="mt-5 space-y-2 border-t border-[var(--color-border)] pt-4 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-secondary)]">Tax (proportional)</dt>
                <dd>
                  <Money cents={CREATE_DRAFT.taxCents} className="font-semibold" />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-text-secondary)]">Tip (proportional)</dt>
                <dd>
                  <Money cents={CREATE_DRAFT.tipCents} className="font-semibold" />
                </dd>
              </div>
              <div className="flex justify-between text-[16px] font-bold">
                <dt>Total</dt>
                <dd>
                  <Money cents={CREATE_DRAFT.totalCents} />
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[13px] text-[var(--color-success)]">
              ✓ Shares reconcile exactly to transaction total
            </p>

            <div className="mt-6 flex gap-2">
              <SecondaryButton href={`${BASE}/create`}>Edit</SecondaryButton>
              <PrimaryButton href={`${BASE}/detail/cava`}>Send requests</PrimaryButton>
            </div>
          </section>

          {/* Incoming immediate accept */}
          <section className="rounded-[16px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <StatusPill tone="warning">Needs your attention</StatusPill>
            <h2 className="mt-3 text-[24px] font-bold">{incoming.title}</h2>
            <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
              From {person("alex").name} · Immediate payment
            </p>

            <div className="mt-5 rounded-[12px] bg-[var(--color-background)] p-4">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                You owe
              </p>
              <p className="money mt-1 text-[36px] font-bold tracking-tight">
                <Money cents={incoming.youOweCents} />
              </p>
            </div>

            <ul className="mt-4 space-y-2 text-[14px]">
              {incoming.items?.map((item) => (
                <li key={item.description} className="flex justify-between">
                  <span>{item.description}</span>
                  <Money cents={item.amountCents} className="font-semibold" />
                </li>
              ))}
              <li className="flex justify-between text-[var(--color-text-secondary)]">
                <span>Tip (shared)</span>
                <Money cents={incoming.tipCents ?? 0} className="font-semibold" />
              </li>
            </ul>

            <p className="mt-4 text-[13px] text-[var(--color-text-secondary)]">
              Accepting will pay now from your SoFi Checking.
            </p>

            <div className="mt-6">
              <PrimaryButton href={`${BASE}/detail/uber`}>Accept &amp; Pay</PrimaryButton>
            </div>
          </section>
        </div>
      </div>
    </MockupShell>
  );
}
