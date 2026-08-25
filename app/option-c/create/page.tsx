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

const BASE = "/option-c";

const STEPS = ["Source", "People", "Items", "Review"] as const;

export default function OptionCCreate() {
  return (
    <MockupShell direction="c">
      <div className="mx-auto max-w-[640px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/create`} />

        <h1 className="text-[28px] font-bold tracking-tight">Create Split</h1>
        <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
          Four short steps — finish and send.
        </p>

        <ol className="mt-5 flex gap-2">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className={[
                "flex-1 rounded-full px-2 py-2 text-center text-[11px] font-bold uppercase tracking-wide",
                i <= 2
                  ? "bg-[var(--color-plus)] text-white"
                  : "bg-[var(--color-neutral-soft)] text-[var(--color-text-secondary)]",
              ].join(" ")}
            >
              {i + 1}. {step}
            </li>
          ))}
        </ol>

        <section className="mt-6 rounded-[16px] bg-white p-5 ring-1 ring-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Step 3 · Items
              </p>
              <h2 className="mt-1 text-[18px] font-bold">{CREATE_DRAFT.title}</h2>
            </div>
            <StatusPill tone="success">Balanced</StatusPill>
          </div>

          <ul className="mt-4 divide-y divide-[var(--color-divider)]">
            {CREATE_DRAFT.items.map((item) => (
              <li key={item.description} className="flex justify-between gap-3 py-3">
                <div>
                  <p className="text-[14px] font-semibold">{item.description}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {item.assignees.map((id) => (
                      <span key={id} className="inline-flex items-center gap-1 text-[12px] text-[var(--color-text-secondary)]">
                        <Avatar initials={person(id).initials} size="sm" />
                        {person(id).name}
                      </span>
                    ))}
                  </div>
                </div>
                <Money cents={item.amountCents} className="font-bold" />
              </li>
            ))}
          </ul>

          <div className="mt-3 flex justify-between border-t border-[var(--color-border)] pt-3 text-[14px]">
            <span className="text-[var(--color-text-secondary)]">Tax + tip</span>
            <Money
              cents={CREATE_DRAFT.taxCents + CREATE_DRAFT.tipCents}
              className="font-semibold"
            />
          </div>
        </section>

        <div className="mt-6 flex justify-between gap-2">
          <SecondaryButton href={BASE}>Back</SecondaryButton>
          <PrimaryButton href={`${BASE}/review`}>Continue to review</PrimaryButton>
        </div>
      </div>
    </MockupShell>
  );
}
