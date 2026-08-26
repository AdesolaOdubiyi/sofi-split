import Link from "next/link";
import { Money, PrimaryButton, SecondaryButton, StatusPill } from "@/components/mockups/shared";
import { Banner } from "@/components/ui";
import { CREATE_DRAFT } from "@/lib/mockups/data";
import { Building2, Lock, ShieldCheck } from "lucide-react";

export default function ExternalPayPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex max-w-xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-xl text-accent">SoFi</span>
            <span className="text-xs uppercase tracking-[0.2em] text-muted">
              Split · Pay
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Lock className="h-3.5 w-3.5" />
            Encrypted
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-6 py-10">
        <p className="mb-6 text-xs uppercase tracking-[0.2em] text-muted">
          Mock link · sofi.app/pay/spl_cava_8k2
        </p>

        <StatusPill tone="warning">Payment request</StatusPill>
        <h1 className="mt-4 font-serif text-4xl leading-tight">
          Alex requested{" "}
          <span className="tabular-nums">
            <Money cents={CREATE_DRAFT.shares.chris} />
          </span>
        </h1>
        <p className="mt-3 text-lg font-semibold">{CREATE_DRAFT.title}</p>
        <p className="mt-2 text-sm text-muted">{CREATE_DRAFT.note}</p>

        <div className="mt-8 border-t border-line">
          <p className="pt-4 text-xs uppercase tracking-[0.2em] text-muted">
            Your items
          </p>
          <ul className="mt-2">
            <li className="flex justify-between border-b border-line py-3.5 text-sm">
              <span>Spicy lamb pita</span>
              <Money cents={1395} className="font-semibold" />
            </li>
            <li className="flex justify-between border-b border-line py-3.5 text-sm">
              <span>Share of sides + tax/tip</span>
              <Money cents={3725} className="font-semibold" />
            </li>
          </ul>
          <div className="flex justify-between border-b border-line py-3.5 text-sm font-semibold">
            <span>Amount due</span>
            <span className="font-serif text-2xl">
              <Money cents={CREATE_DRAFT.shares.chris} />
            </span>
          </div>
        </div>

        <div className="mt-4 flex h-24 items-center justify-center border border-dashed border-line text-sm text-muted">
          Receipt attached · cava.png
        </div>

        <h2 className="mt-10 font-serif text-2xl">Pay without a SoFi account</h2>
        <p className="mt-2 text-sm text-muted">
          Connect your bank (Plaid-style) or pay by card (Stripe-style). Mock
          only.
        </p>

        <button
          type="button"
          className="mt-6 flex w-full items-center gap-3 border-b border-line py-3.5 text-left hover:bg-accent-soft/40"
        >
          <Building2 className="h-5 w-5 text-accent" />
          <span>
            <span className="block text-sm font-semibold">Pay with bank</span>
            <span className="block text-xs text-muted">
              Instant ACH via secure bank link
            </span>
          </span>
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-3 border-b border-line py-3.5 text-left hover:bg-accent-soft/40"
        >
          <ShieldCheck className="h-5 w-5 text-accent" />
          <span>
            <span className="block text-sm font-semibold">Pay with card</span>
            <span className="block text-xs text-muted">
              Debit or credit · processing fee may apply
            </span>
          </span>
        </button>

        <div className="mt-6">
          <PrimaryButton href="/option-a/detail/cava">
            Continue to pay <Money cents={CREATE_DRAFT.shares.chris} />
          </PrimaryButton>
        </div>

        <Banner kind="success">
          <p className="font-semibold text-accent-deep">
            Have SoFi? Pay instantly — no bank linking.
          </p>
          <p className="mt-1 text-accent-deep/90">
            Create a free SoFi account for seamless Split payments, Tracker
            history, and moving reimbursements into Vaults, Invest, or Crypto.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Link
              href="/option-a"
              className="inline-flex min-h-12 items-center bg-accent px-5 text-sm font-medium text-white hover:bg-accent-deep"
            >
              Create SoFi account
            </Link>
            <Link
              href="/option-a/review"
              className="text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              Already a member? Sign in
            </Link>
          </div>
        </Banner>

        <p className="mt-8 text-center text-xs text-muted">
          Demo mockup ·{" "}
          <Link href="/option-a" className="text-accent hover:underline">
            Back to tracker
          </Link>
        </p>
        <div className="mt-4 flex justify-center">
          <SecondaryButton href="/option-a/create">
            See host share-invite step
          </SecondaryButton>
        </div>
      </main>
    </div>
  );
}
