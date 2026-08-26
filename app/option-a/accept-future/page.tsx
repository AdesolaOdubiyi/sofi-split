import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { Banner, PageHeader } from "@/components/ui";
import { MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionAAcceptFuture() {
  const cabin = MOCK_SPLITS.find((s) => s.id === "cabin")!;

  return (
    <MockupShell>
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={`${BASE}/accept-future`} />
        <PageHeader
          eyebrow="Future obligation"
          title={cabin.title}
          subtitle={`From ${person("alex").name} · Due ${cabin.dueDate}`}
        />

        <Banner kind="success">
          No money moves today. Choose how you want to pay on the due date.
        </Banner>

        <p className="text-xs uppercase tracking-[0.2em] text-muted">Your share</p>
        <p className="mt-2 font-serif text-5xl">
          <Money cents={cabin.youOweCents} />
        </p>
        <p className="mt-2 text-sm text-muted">Scheduled for {cabin.dueDate}</p>

        <div className="mt-10 space-y-0 border-t border-line">
          <button
            type="button"
            className="w-full border-b border-line py-5 text-left transition-colors hover:bg-accent-soft/50"
          >
            <div className="flex items-center gap-2">
              <StatusPill tone="info">Recommended</StatusPill>
              <p className="text-sm font-semibold">Accept &amp; Auto-Pay</p>
            </div>
            <p className="mt-2 text-sm text-muted">
              Authorize SoFi to pay <Money cents={cabin.youOweCents} /> on{" "}
              {cabin.dueDate}. Disable anytime before settlement.
            </p>
          </button>
          <button
            type="button"
            className="w-full border-b border-line py-5 text-left transition-colors hover:bg-accent-soft/50"
          >
            <p className="text-sm font-semibold">Accept &amp; Pay Later</p>
            <p className="mt-2 text-sm text-muted">
              Confirm the amount. You&apos;ll pay manually when due — nothing
              charges today.
            </p>
          </button>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <SecondaryButton href={BASE}>Not now</SecondaryButton>
          <PrimaryButton href={`${BASE}/detail/cabin`}>Confirm choice</PrimaryButton>
        </div>
      </div>
    </MockupShell>
  );
}
