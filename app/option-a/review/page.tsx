import {
  Avatar,
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { Banner, PageHeader } from "@/components/ui";
import { CREATE_DRAFT, MOCK_SPLITS, person } from "@/lib/mockups/data";

const BASE = "/option-a";

export default function OptionAReview() {
  const incoming = MOCK_SPLITS.find((s) => s.id === "uber")!;

  return (
    <MockupShell>
      <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={`${BASE}/review`} />
        <PageHeader
          eyebrow="Review"
          title="Confirm before send"
          subtitle="Creator review and incoming Accept & Pay — side by side."
        />

        <div className="grid gap-14 lg:grid-cols-2">
          <section>
            <StatusPill tone="info">Before you send</StatusPill>
            <h2 className="mt-4 font-serif text-2xl">{CREATE_DRAFT.title}</h2>
            <p className="mt-2 text-sm text-muted">
              Confirm each person&apos;s share, tax/tip, and receipt.
            </p>
            <ul className="mt-6">
              {CREATE_DRAFT.participants.map((id) => {
                const p = person(id);
                return (
                  <li
                    key={id}
                    className="flex items-center justify-between border-b border-line py-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar initials={p.initials} />
                      <span className="text-sm font-semibold">{p.name}</span>
                    </div>
                    <Money
                      cents={CREATE_DRAFT.shares[id]}
                      className="font-serif text-xl"
                    />
                  </li>
                );
              })}
            </ul>
            <dl className="mt-6 space-y-2 border-b border-line pb-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Tax (proportional)</dt>
                <dd>
                  <Money cents={CREATE_DRAFT.taxCents} className="font-semibold" />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Tip (proportional)</dt>
                <dd>
                  <Money cents={CREATE_DRAFT.tipCents} className="font-semibold" />
                </dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>Total</dt>
                <dd className="font-serif text-2xl">
                  <Money cents={CREATE_DRAFT.totalCents} />
                </dd>
              </div>
            </dl>
            <Banner kind="success">Shares reconcile exactly to transaction total</Banner>
            <div className="flex flex-wrap gap-2">
              <SecondaryButton href={`${BASE}/create`}>Edit</SecondaryButton>
              <PrimaryButton href={`${BASE}/detail/cava`}>Send requests</PrimaryButton>
            </div>
          </section>

          <section>
            <StatusPill tone="warning">Needs your attention</StatusPill>
            <h2 className="mt-4 font-serif text-2xl">{incoming.title}</h2>
            <p className="mt-2 text-sm text-muted">
              From {person("alex").name} · Immediate payment
            </p>
            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-muted">
              You owe
            </p>
            <p className="mt-2 font-serif text-5xl text-ink">
              <Money cents={incoming.youOweCents} />
            </p>
            <ul className="mt-6 border-t border-line">
              {incoming.items?.map((item) => (
                <li
                  key={item.description}
                  className="flex justify-between border-b border-line py-3.5 text-sm"
                >
                  <span>{item.description}</span>
                  <Money cents={item.amountCents} className="font-semibold" />
                </li>
              ))}
              <li className="flex justify-between border-b border-line py-3.5 text-sm text-muted">
                <span>Tip (shared)</span>
                <Money cents={incoming.tipCents ?? 0} className="font-semibold" />
              </li>
            </ul>
            <p className="mt-4 text-sm text-muted">
              Accepting will pay now from your SoFi Checking.
            </p>
            <div className="mt-6">
              <PrimaryButton href={`${BASE}/detail/uber`}>
                Accept &amp; Pay
              </PrimaryButton>
            </div>
          </section>
        </div>
      </div>
    </MockupShell>
  );
}
