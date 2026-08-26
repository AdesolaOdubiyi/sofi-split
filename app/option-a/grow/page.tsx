import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { CardTitle, PageHeader } from "@/components/ui";
import { Bitcoin, Landmark, LineChart, PiggyBank, Wallet } from "lucide-react";

const BASE = "/option-a";

const DESTINATIONS = [
  {
    id: "checking",
    title: "Keep in Checking",
    subtitle: "Available to spend · FDIC insured via SoFi Bank",
    icon: Wallet,
    recommended: false,
  },
  {
    id: "vault",
    title: "Move to a Savings Vault",
    subtitle: "High-yield Savings · goal Vaults · Autopilot-ready",
    icon: PiggyBank,
    recommended: true,
  },
  {
    id: "invest",
    title: "Put it in Invest",
    subtitle: "Stocks & ETFs from $1 · Active or automated investing",
    icon: LineChart,
    recommended: false,
  },
  {
    id: "crypto",
    title: "Buy Crypto",
    subtitle: "Bitcoin, Ethereum, and 25+ coins in SoFi Crypto",
    icon: Bitcoin,
    recommended: false,
  },
  {
    id: "credit",
    title: "Pay toward credit",
    subtitle: "Apply to SoFi Credit Card or loan payoff",
    icon: Landmark,
    recommended: false,
  },
] as const;

export default function OptionAGrowPage() {
  return (
    <MockupShell>
      <div className="mx-auto max-w-3xl px-6 py-8 lg:px-10 lg:py-12">
        <FlowNav base={BASE} current={`${BASE}/grow`} />

        <PageHeader
          eyebrow="Payment received · optional"
          title="Jordan paid you back"
          subtitle="Dinner at Cava · your share of the settlement just landed."
        />

        <div className="mb-10 border-b border-line pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Amount received
          </p>
          <p className="mt-2 font-serif text-5xl text-accent">
            <Money cents={4650} />
          </p>
          <p className="mt-3 text-sm text-muted">
            Default destination is Checking. Choose where this money should go
            next — same products already in the SoFi app.
          </p>
        </div>

        <CardTitle>Put it to work</CardTitle>
        <p className="mb-6 -mt-4 text-sm text-muted">
          SoFi money loop: Savings Vaults, Invest, and Crypto after you get paid —
          never required.
        </p>

        <ul>
          {DESTINATIONS.map((dest) => {
            const Icon = dest.icon;
            return (
              <li key={dest.id}>
                <button
                  type="button"
                  className={[
                    "flex w-full items-start gap-3 border-b border-line py-3.5 text-left transition-colors duration-150 hover:bg-accent-soft/40",
                    dest.recommended ? "bg-accent-soft/60" : "",
                  ].join(" ")}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center bg-accent-soft text-accent">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{dest.title}</span>
                      {dest.recommended ? (
                        <StatusPill tone="info">Suggested</StatusPill>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {dest.subtitle}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-wrap gap-2">
          <PrimaryButton href={`${BASE}/detail/cava`}>
            Confirm destination
          </PrimaryButton>
          <SecondaryButton href={BASE}>Skip for now</SecondaryButton>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-muted">
          Mockup only. Investing and crypto involve risk and are not FDIC insured.
          Savings APY follows SoFi&apos;s live offers; this screen does not execute
          real transfers.
        </p>
      </div>
    </MockupShell>
  );
}
