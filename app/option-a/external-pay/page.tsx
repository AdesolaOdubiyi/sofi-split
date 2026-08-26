import Link from "next/link";
import {
  Money,
  PrimaryButton,
  SecondaryButton,
  StatusPill,
} from "@/components/mockups/shared";
import { CREATE_DRAFT } from "@/lib/mockups/data";
import { Building2, Lock, ShieldCheck } from "lucide-react";
import "@/design-mockups/sofi-tokens.css";

/**
 * External / non-SoFi participant pay page.
 * Mimics a secure hosted payment link (Stripe Checkout–style chrome +
 * bank connect via Plaid-like step), with a soft SoFi acquisition CTA.
 * Intentionally outside the full member shell so it feels like a shareable URL.
 */
export default function ExternalPayPage() {
  return (
    <div className="mockup-page min-h-screen bg-[var(--color-background)]">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-[560px] items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[18px] font-bold text-[var(--color-primary)]">
              SoFi
            </span>
            <span className="text-[12px] font-semibold text-[var(--color-text-secondary)]">
              Split · Pay securely
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-text-secondary)]">
            <Lock className="h-3.5 w-3.5" />
            Encrypted
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[560px] px-4 py-8">
        <p className="mb-4 text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
          Mock shareable link · sofi.app/pay/spl_cava_8k2
        </p>

        <section className="rounded-[20px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <StatusPill tone="warning">Payment request</StatusPill>
          <h1 className="mt-3 text-[24px] font-bold tracking-tight text-[var(--color-text-primary)]">
            Alex requested{" "}
            <span className="money">
              <Money cents={CREATE_DRAFT.shares.chris} />
            </span>
          </h1>
          <p className="mt-2 text-[16px] font-semibold text-[var(--color-text-primary)]">
            {CREATE_DRAFT.title}
          </p>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
            {CREATE_DRAFT.note}
          </p>

          <div className="mt-5 rounded-[12px] bg-[var(--color-background)] p-4">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              Your items
            </p>
            <ul className="mt-2 space-y-1.5 text-[14px]">
              <li className="flex justify-between">
                <span>Spicy lamb pita</span>
                <Money cents={1395} className="font-semibold" />
              </li>
              <li className="flex justify-between">
                <span>Share of sides + tax/tip</span>
                <Money cents={3725} className="font-semibold" />
              </li>
            </ul>
            <div className="mt-3 flex justify-between border-t border-[var(--color-border)] pt-3 text-[15px] font-bold">
              <span>Amount due</span>
              <Money cents={CREATE_DRAFT.shares.chris} />
            </div>
          </div>

          <div className="mt-4 flex h-24 items-center justify-center rounded-[12px] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-background)] text-[13px] text-[var(--color-text-secondary)]">
            Receipt attached · cava.png
          </div>
        </section>

        <section className="mt-4 rounded-[20px] bg-white p-6 shadow-[var(--shadow-card)] ring-1 ring-[var(--color-border)]">
          <h2 className="text-[16px] font-bold">Pay without a SoFi account</h2>
          <p className="mt-1 text-[13px] text-[var(--color-text-secondary)]">
            Connect your bank securely (Plaid-style) or pay by card (Stripe-style).
            Mock only — no real charge.
          </p>

          <button
            type="button"
            className="mt-4 flex w-full items-center gap-3 rounded-[14px] border border-[var(--color-border-strong)] bg-white px-4 py-3.5 text-left hover:bg-[var(--color-background)]"
          >
            <Building2 className="h-5 w-5 text-[var(--color-link)]" />
            <span>
              <span className="block text-[14px] font-bold">Pay with bank</span>
              <span className="block text-[12px] text-[var(--color-text-secondary)]">
                Instant ACH via secure bank link
              </span>
            </span>
          </button>

          <button
            type="button"
            className="mt-2 flex w-full items-center gap-3 rounded-[14px] border border-[var(--color-border-strong)] bg-white px-4 py-3.5 text-left hover:bg-[var(--color-background)]"
          >
            <ShieldCheck className="h-5 w-5 text-[var(--color-link)]" />
            <span>
              <span className="block text-[14px] font-bold">Pay with card</span>
              <span className="block text-[12px] text-[var(--color-text-secondary)]">
                Debit or credit · processing fee may apply
              </span>
            </span>
          </button>

          <div className="mt-5">
            <PrimaryButton href="/option-a/detail/cava">
              Continue to pay <Money cents={CREATE_DRAFT.shares.chris} />
            </PrimaryButton>
          </div>
        </section>

        {/* Acquisition CTA — soft, not blocking */}
        <aside className="mt-4 rounded-[16px] border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] px-5 py-4">
          <p className="text-[14px] font-bold text-[var(--color-text-primary)]">
            Have SoFi? Pay instantly — no bank linking.
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-text-secondary)]">
            Create a free SoFi account for seamless Split payments, Tracker
            history, and the option to move reimbursements into Savings Vaults,
            Invest, or Crypto.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/option-a"
              className="inline-flex rounded-full bg-[var(--color-plus)] px-4 py-2 text-[13px] font-semibold text-white"
            >
              Create SoFi account
            </Link>
            <span className="inline-flex items-center text-[12px] text-[var(--color-text-secondary)]">
              Already a member?{" "}
              <Link href="/option-a/review" className="ml-1 font-semibold text-[var(--color-link)]">
                Sign in to pay
              </Link>
            </span>
          </div>
        </aside>

        <p className="mt-6 text-center text-[11px] text-[var(--color-text-secondary)]">
          Demo mockup · not a live payment page ·{" "}
          <Link href="/option-a" className="text-[var(--color-link)] hover:underline">
            Back to tracker
          </Link>
        </p>

        <div className="mt-4 flex justify-center">
          <SecondaryButton href="/option-a/create">
            See host “Share invite” step
          </SecondaryButton>
        </div>
      </main>
    </div>
  );
}
