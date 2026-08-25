import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { CREATE_DRAFT, MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-c";

export default function OptionCReview() {
  const incoming = MOCK_SPLITS.find((s) => s.id === "uber")!;

  return (
    <MockupShell direction="c">
      <div className="mx-auto max-w-[640px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/review`} />

        {/* Single dominant action card for incoming */}
        <section className="rounded-[20px] bg-white p-6 shadow-[var(--shadow-card)] ring-2 ring-[var(--color-warning)]">
          <StatusPill tone="warning">Action required</StatusPill>
          <h1 className="mt-3 text-[26px] font-bold">{incoming.title}</h1>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            {person("alex").name} · pay now when you accept
          </p>
          <p className="money mt-5 text-[40px] font-bold tracking-tight">
            <Money cents={incoming.youOweCents} />
          </p>
          <ul className="mt-4 space-y-1 text-[14px] text-[var(--color-text-secondary)]">
            <li>Assigned: half of airport ride + tip</li>
            <li>Payout destination: creator&apos;s Checking</li>
          </ul>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <PrimaryButton href={`${BASE}/detail/uber`}>Accept &amp; Pay</PrimaryButton>
            <SecondaryButton href={BASE}>Remind me later</SecondaryButton>
          </div>
        </section>

        <section className="mt-8 rounded-[16px] bg-white p-5 ring-1 ring-[var(--color-border)]">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Also · your draft ready to send
          </p>
          <h2 className="mt-2 text-[18px] font-bold">{CREATE_DRAFT.title}</h2>
          <div className="mt-3 space-y-2">
            {CREATE_DRAFT.participants.map((id) => (
              <div key={id} className="flex justify-between text-[14px]">
                <span>{person(id).name}</span>
                <Money cents={CREATE_DRAFT.shares[id]} className="font-semibold" />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <PrimaryButton href={`${BASE}/detail/cava`}>Send requests</PrimaryButton>
          </div>
        </section>
      </div>
    </MockupShell>
  );
}
