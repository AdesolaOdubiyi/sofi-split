import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-c";

export default function OptionCAcceptFuture() {
  const cabin = MOCK_SPLITS.find((s) => s.id === "cabin")!;

  return (
    <MockupShell direction="c">
      <div className="mx-auto max-w-[560px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/accept-future`} />

        <section className="rounded-[20px] bg-white p-6 ring-2 ring-[var(--color-plus)]">
          <StatusPill tone="info">Decide now · pay later</StatusPill>
          <h1 className="mt-3 text-[26px] font-bold">{cabin.title}</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            {person("alex").name} · Due {cabin.dueDate}
          </p>

          <p className="money mt-5 text-[40px] font-bold">
            <Money cents={cabin.youOweCents} />
          </p>
          <p className="mt-2 text-[14px] text-[var(--color-text-secondary)]">
            Choosing either option confirms the amount. Money does not move today.
          </p>

          <div className="mt-6 space-y-3">
            <PrimaryButton href={`${BASE}/detail/cabin`}>
              Accept &amp; Auto-Pay on {cabin.dueDate}
            </PrimaryButton>
            <SecondaryButton href={`${BASE}/detail/cabin`}>
              Accept &amp; Pay Later
            </SecondaryButton>
          </div>

          <p className="mt-5 text-[12px] leading-relaxed text-[var(--color-text-secondary)]">
            Auto-Pay can be disabled before the due date. Cancelled events invalidate
            Auto-Pay and keep the full activity history.
          </p>
        </section>
      </div>
    </MockupShell>
  );
}
