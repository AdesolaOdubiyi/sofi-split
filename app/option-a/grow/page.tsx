import {
  FlowNav,
  MockupShell,
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { Bitcoin, Landmark, LineChart, PiggyBank, Wallet } from "lucide-react";

const BASE = "/option-a";

/**
 * Post-settlement "SoFi money loop" — shown to the member who just received
 * a reimbursement. Destinations map to real SoFi products:
 * Checking, Savings Vaults, Invest (Active Invest), Crypto.
 */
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
      <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
        <FlowNav base={BASE} current={`${BASE}/grow`} />

        <div className="mb-2 flex flex-wrap items-center gap-2">
          <StatusPill tone="success">Payment received</StatusPill>
          <StatusPill tone="info">Optional · opt-in</StatusPill>
        </div>

        <h1 className="mt-3 text-[28px] font-bold tracking-tight">
          Jordan paid you back
        </h1>
        <p className="mt-1 text-[15px] text-[var(--color-text-secondary)]">
          Dinner at Cava · your share of the settlement just landed.
        </p>

        <div className="mt-5 rounded-[16px] border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            Amount received
          </p>
          <p className="money mt-1 text-[40px] font-bold tracking-tight text-[var(--color-success)]">
            <Money cents={4650} />
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-text-secondary)]">
            Default destination is Checking. Choose where this money should go
            next — same products already in the SoFi app.
          </p>
        </div>

        <h2 className="mt-8 text-[13px] font-bold uppercase tracking-wide text-[var(--color-text-secondary)]">
          Put it to work
        </h2>
        <p className="mt-1 mb-4 text-[14px] text-[var(--color-text-secondary)]">
          Inspired by SoFi&apos;s money loop: Savings Vaults, Invest, and Crypto
          after you get paid — never required.
        </p>

        <div className="space-y-3">
          {DESTINATIONS.map((dest) => {
            const Icon = dest.icon;
            return (
              <button
                key={dest.id}
                type="button"
                className={[
                  "flex w-full items-start gap-3 rounded-[16px] bg-white p-4 text-left shadow-[var(--shadow-card)] ring-1 transition-shadow hover:shadow-md",
                  dest.recommended
                    ? "ring-2 ring-[var(--color-plus)]"
                    : "ring-[var(--color-border)]",
                ].join(" ")}
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-link)]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold">{dest.title}</span>
                    {dest.recommended ? (
                      <StatusPill tone="info">Suggested</StatusPill>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-[13px] text-[var(--color-text-secondary)]">
                    {dest.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <PrimaryButton href={`${BASE}/detail/cava`}>
            Confirm destination
          </PrimaryButton>
          <SecondaryButton href={BASE}>Skip for now</SecondaryButton>
        </div>

        <p className="mt-6 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
          Mockup only. Investing and crypto involve risk and are not FDIC insured.
          Savings APY and product availability follow SoFi&apos;s live offers;
          this screen does not execute real transfers.
        </p>
      </div>
    </MockupShell>
  );
}
