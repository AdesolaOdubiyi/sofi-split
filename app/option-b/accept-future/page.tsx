import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-b";

export default function OptionBAcceptFuture() {
  const cabin = MOCK_SPLITS.find((s) => s.id === "cabin")!;

  return (
    <MockupShell direction="b">
      <div className="mx-auto max-w-[640px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/accept-future`} />

        <div className="rounded-[28px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <StatusPill tone="info">Upcoming event</StatusPill>
          <h1 className="mt-3 text-[28px] font-bold">{cabin.title}</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            {person("alex").name} invited you · Due {cabin.dueDate}
          </p>

          <div className="mt-6 text-center">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Your part of the trip
            </p>
            <p className="money mt-2 text-[44px] font-bold tracking-tight">
              <Money cents={cabin.youOweCents} />
            </p>
            <p className="mt-2 text-[14px] text-[var(--color-text-secondary)]">
              Nothing is charged today. Pick how you want to handle the due date.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="rounded-[20px] bg-[var(--color-hero)] p-5 text-white">
              <p className="text-[17px] font-bold">Accept &amp; Auto-Pay</p>
              <p className="mt-1 text-[13px] text-white/90">
                SoFi pays on {cabin.dueDate}. Clear in your tracker as Auto-Pay enabled.
              </p>
              <div className="mt-4">
                <PrimaryButton href={`${BASE}/detail/cabin`}>Use Auto-Pay</PrimaryButton>
              </div>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-strong)] p-5">
              <p className="text-[17px] font-bold">Accept &amp; Pay Later</p>
              <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
                You&apos;ll get reminders, then pay manually when ready.
              </p>
              <div className="mt-4">
                <SecondaryButton href={`${BASE}/detail/cabin`}>Pay later</SecondaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MockupShell>
  );
}
