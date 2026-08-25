import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionAAcceptFuture() {
  const cabin = MOCK_SPLITS.find((s) => s.id === "cabin")!;

  return (
    <MockupShell direction="a">
      <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/accept-future`} />

        <section className="rounded-[16px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <StatusPill tone="info">Future obligation · no money moves yet</StatusPill>
          <h1 className="mt-3 text-[28px] font-bold tracking-tight">{cabin.title}</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            From {person("alex").name} · Due {cabin.dueDate}
          </p>

          <div className="mt-5 rounded-[12px] bg-[var(--color-background)] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Your share
            </p>
            <p className="money mt-1 text-[36px] font-bold">
              <Money cents={cabin.youOweCents} />
            </p>
            <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
              Scheduled for {cabin.dueDate} — choose how you want to pay.
            </p>
          </div>

          <div className="mt-6 grid gap-3">
            <button
              type="button"
              className="rounded-[16px] border-2 border-[var(--color-plus)] bg-[var(--color-primary-soft)] p-4 text-left"
            >
              <p className="text-[16px] font-bold">Accept &amp; Auto-Pay</p>
              <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                Authorize SoFi to pay <Money cents={cabin.youOweCents} /> on {cabin.dueDate}.
                You can disable Auto-Pay anytime before settlement.
              </p>
            </button>
            <button
              type="button"
              className="rounded-[16px] border border-[var(--color-border-strong)] bg-white p-4 text-left"
            >
              <p className="text-[16px] font-bold">Accept &amp; Pay Later</p>
              <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                Confirm the amount is correct. You&apos;ll pay manually when due — nothing
                charges today.
              </p>
            </button>
          </div>

          <div className="mt-6 flex gap-2">
            <SecondaryButton href={BASE}>Not now</SecondaryButton>
            <PrimaryButton href={`${BASE}/detail/cabin`}>Confirm choice</PrimaryButton>
          </div>
        </section>
      </div>
    </MockupShell>
  );
}
