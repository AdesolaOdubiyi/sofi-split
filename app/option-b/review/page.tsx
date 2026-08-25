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

const BASE = "/option-b";

export default function OptionBReview() {
  const incoming = MOCK_SPLITS.find((s) => s.id === "uber")!;

  return (
    <MockupShell direction="b">
      <div className="mx-auto max-w-[800px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/review`} />

        <section className="mb-6 rounded-[24px] bg-[var(--color-hero)] p-6 text-white">
          <p className="text-[13px] font-semibold opacity-90">Ready to send</p>
          <h1 className="mt-1 text-[28px] font-bold">{CREATE_DRAFT.title}</h1>
          <p className="mt-2 text-[15px] opacity-90">
            Everyone will see the event, their items, and why they owe what they owe.
          </p>
        </section>

        <div className="space-y-4">
          {CREATE_DRAFT.participants.map((id) => {
            const p = person(id);
            const items = CREATE_DRAFT.items.filter((i) => i.assignees.includes(id));
            return (
              <div
                key={id}
                className="rounded-[20px] bg-white p-5 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar initials={p.initials} />
                    <div>
                      <p className="font-bold">{p.name}</p>
                      <p className="text-[12px] text-[var(--color-text-secondary)]">
                        {items.length} item{items.length === 1 ? "" : "s"} + share of tax/tip
                      </p>
                    </div>
                  </div>
                  <Money cents={CREATE_DRAFT.shares[id]} className="text-[20px] font-bold" />
                </div>
                <ul className="mt-3 space-y-1 text-[13px] text-[var(--color-text-secondary)]">
                  {items.map((item) => (
                    <li key={item.description}>· {item.description}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex gap-2">
          <SecondaryButton href={`${BASE}/create`}>Edit</SecondaryButton>
          <PrimaryButton href={`${BASE}/detail/cava`}>Send to the group</PrimaryButton>
        </div>

        <section className="mt-10 rounded-[24px] bg-white p-6 ring-1 ring-[var(--color-border)]">
          <StatusPill tone="warning">Incoming · immediate</StatusPill>
          <h2 className="mt-3 text-[22px] font-bold">{incoming.title}</h2>
          <p className="text-[14px] text-[var(--color-text-secondary)]">
            {person("alex").name} asked you to cover your half
          </p>
          <p className="money mt-4 text-[32px] font-bold">
            <Money cents={incoming.youOweCents} />
          </p>
          <div className="mt-5">
            <PrimaryButton href={`${BASE}/detail/uber`}>Accept &amp; Pay</PrimaryButton>
          </div>
        </section>
      </div>
    </MockupShell>
  );
}
