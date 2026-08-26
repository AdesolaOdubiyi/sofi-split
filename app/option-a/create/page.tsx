import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { Banner, CardTitle, PageHeader } from "@/components/ui";
import { CREATE_DRAFT, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionACreate() {
  return (
    <MockupShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={`${BASE}/create`} />
        <PageHeader
          eyebrow="Create"
          title="Create Split"
          subtitle="From transaction · assign items · reconcile to total"
          actions={
            <>
              <SecondaryButton href={BASE}>Cancel</SecondaryButton>
              <PrimaryButton href={`${BASE}/review`}>Review &amp; Send</PrimaryButton>
            </>
          }
        />

        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-10">
            <section>
              <CardTitle>Source</CardTitle>
              <div className="flex flex-wrap gap-3">
                {["Existing transaction", "Manual entry", "Receipt photo"].map(
                  (label, i) => (
                    <button
                      key={label}
                      type="button"
                      className={[
                        "min-h-12 px-5 text-sm font-medium transition-colors duration-150",
                        i === 0
                          ? "bg-accent text-white"
                          : "border border-line text-ink hover:border-accent hover:text-accent",
                      ].join(" ")}
                    >
                      {label}
                    </button>
                  ),
                )}
              </div>
              <div className="mt-5 border-b border-line pb-4">
                <p className="font-serif text-2xl">{CREATE_DRAFT.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {CREATE_DRAFT.source} · Total{" "}
                  <Money cents={CREATE_DRAFT.totalCents} />
                </p>
              </div>
            </section>

            <section>
              <div className="mb-6 flex items-end justify-between gap-3">
                <CardTitle>Items</CardTitle>
                <StatusPill tone="success">Reconciled</StatusPill>
              </div>
              <ul>
                {CREATE_DRAFT.items.map((item) => (
                  <li
                    key={item.description}
                    className="flex items-start justify-between gap-3 border-b border-line py-3.5"
                  >
                    <div>
                      <p className="text-sm font-semibold">{item.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {item.assignees.map((id) => {
                          const p = person(id);
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1.5 bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
                            >
                              <Avatar initials={p.initials} size="sm" />
                              {p.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <Money cents={item.amountCents} className="text-sm font-semibold" />
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between border-b border-line pb-2">
                  <span className="text-muted">Tax</span>
                  <Money cents={CREATE_DRAFT.taxCents} className="font-semibold" />
                </div>
                <div className="flex justify-between border-b border-line pb-2">
                  <span className="text-muted">Tip</span>
                  <Money cents={CREATE_DRAFT.tipCents} className="font-semibold" />
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-10">
            <section>
              <CardTitle>Participants</CardTitle>
              <ul>
                {CREATE_DRAFT.participants.map((id) => {
                  const p = person(id);
                  const isExternal = id === "chris";
                  return (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-2 border-b border-line py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Avatar initials={p.initials} />
                        <div>
                          <p className="text-sm font-semibold">{p.name}</p>
                          <p
                            className={`text-xs ${isExternal ? "text-warn" : "text-muted"}`}
                          >
                            {isExternal ? "Not on SoFi · invite link" : "SoFi member"}
                          </p>
                        </div>
                      </div>
                      <Money
                        cents={CREATE_DRAFT.shares[id]}
                        className="text-sm font-semibold"
                      />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-4 flex justify-between border-b border-line pb-3">
                <span className="text-sm font-semibold">Total</span>
                <Money
                  cents={CREATE_DRAFT.totalCents}
                  className="font-serif text-2xl"
                />
              </div>
            </section>

            <section>
              <CardTitle>Share invite</CardTitle>
              <p className="mb-4 text-sm text-muted">
                Chris isn&apos;t on SoFi. Send a secure pay link. Soft CTA invites
                them to join for instant pay.
              </p>
              <p className="border-b border-line pb-3 font-mono text-xs text-muted">
                sofi.app/pay/spl_cava_8k2
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <PrimaryButton href={`${BASE}/external-pay`}>
                  Preview external pay
                </PrimaryButton>
                <SecondaryButton type="button">Copy link</SecondaryButton>
              </div>
            </section>

            <section>
              <CardTitle>Receipt &amp; note</CardTitle>
              <div className="flex h-28 items-center justify-center border border-dashed border-line text-sm text-muted">
                Receipt preview · cava.png
              </div>
              <p className="mt-3 text-sm text-muted">{CREATE_DRAFT.note}</p>
            </section>

            <Banner kind="success">
              Shares reconcile exactly to the transaction total.
            </Banner>
          </div>
        </div>
      </div>
    </MockupShell>
  );
}
