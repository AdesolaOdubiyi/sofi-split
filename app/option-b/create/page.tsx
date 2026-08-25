import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
} from "@/components/mockups/shared";
import { CREATE_DRAFT, person } from "@/lib/mockups/data";

const BASE = "/option-b";

export default function OptionBCreate() {
  return (
    <MockupShell direction="b">
      <div className="mx-auto max-w-[800px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/create`} />
        <h1 className="text-[28px] font-bold tracking-tight">Create an event split</h1>
        <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">
          Name the moment first — then money details.
        </p>

        <div className="mt-6 space-y-4">
          <section className="rounded-[24px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Event name
            </label>
            <p className="mt-2 text-[22px] font-bold">{CREATE_DRAFT.title}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {["From transaction", "Manual", "From receipt"].map((label, i) => (
                <span
                  key={label}
                  className={[
                    "rounded-full px-3 py-1.5 text-[13px] font-semibold",
                    i === 0
                      ? "bg-[var(--color-hero)] text-white"
                      : "bg-[var(--color-background)] text-[var(--color-text-secondary)]",
                  ].join(" ")}
                >
                  {label}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-[24px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <h2 className="text-[16px] font-bold">Who was there?</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {CREATE_DRAFT.participants.map((id) => {
                const p = person(id);
                return (
                  <div
                    key={id}
                    className="flex items-center gap-2 rounded-full bg-[var(--color-primary-soft)] px-3 py-2"
                  >
                    <Avatar initials={p.initials} size="sm" />
                    <span className="text-[13px] font-semibold">{p.name}</span>
                  </div>
                );
              })}
              <button
                type="button"
                className="rounded-full border border-dashed border-[var(--color-border-strong)] px-3 py-2 text-[13px] font-semibold text-[var(--color-text-secondary)]"
              >
                + Add
              </button>
            </div>
          </section>

          <section className="rounded-[24px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
            <h2 className="text-[16px] font-bold">Assign the bill</h2>
            <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
              Shared items split evenly · tax &amp; tip follow subtotals
            </p>
            <ul className="mt-4 space-y-3">
              {CREATE_DRAFT.items.map((item) => (
                <li
                  key={item.description}
                  className="rounded-[16px] bg-[var(--color-background)] px-4 py-3"
                >
                  <div className="flex justify-between gap-3">
                    <p className="font-semibold">{item.description}</p>
                    <Money cents={item.amountCents} className="font-bold" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.assignees.map((id) => (
                      <span
                        key={id}
                        className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold ring-1 ring-[var(--color-border)]"
                      >
                        {person(id).name}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex justify-end gap-2">
            <SecondaryButton href={BASE}>Cancel</SecondaryButton>
            <PrimaryButton href={`${BASE}/review`}>Review event</PrimaryButton>
          </div>
        </div>
      </div>
    </MockupShell>
  );
}
