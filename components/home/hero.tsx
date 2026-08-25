import {
  ArrowDownToLine,
  ArrowLeftRight,
  CalendarDays,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import { ProductCard } from "@/components/home/product-card";

const PRODUCTS = [
  {
    title: "Personal Loan",
    description: "Pay off high-rate debt with no fees required",
    action: "View your rate",
  },
  {
    title: "Student Loan Refinancing",
    description: "No fees and competitive rates",
    action: "View your rate",
  },
  {
    title: "Private Student Loan",
    description: "Flexible repayment terms and no fees required",
    action: "View your rate",
  },
  {
    title: "Mortgage and Home Equity",
    description: "Purchase, refinance or home equity options available",
    action: "View your rate",
  },
  {
    title: "Banking",
    description: "Get up to $400",
    action: "Sign up",
  },
  {
    title: "Split",
    description: "Split, track, and settle shared expenses",
    action: "Get started",
    href: "/split",
    isNew: true,
  },
  {
    title: "Smart Card",
    description: "5% rewards at grocery stores",
    action: "View more",
  },
  {
    title: "Crypto",
    description: "Buy, sell, and hold 25+ coins",
    action: "Explore",
  },
  {
    title: "Invest",
    description: "Start trading for $1",
    action: "Get up to $2,000",
  },
  {
    title: "Life Insurance",
    description: "Coverage starting at $5/month",
    action: "View your quote",
  },
  {
    title: "Small Business Loans",
    description: "Get the capital you need",
    action: "Check eligibility",
  },
] as const;

const QUICK_ACTIONS = [
  { label: "Download App", icon: ArrowDownToLine },
  { label: "Open an account", icon: LayoutGrid },
  { label: "Transfer", icon: ArrowLeftRight },
  { label: "Pay bills", icon: CalendarDays },
] as const;

export function HomeHero() {
  return (
    <section className="bg-sofi-hero">
      <div className="relative mx-auto max-w-[1200px] px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <div className="absolute right-4 top-3 hidden max-w-[280px] rounded-full bg-sofi-plus-pill px-3.5 py-2 text-[12px] font-semibold leading-snug text-white shadow-sm lg:right-8 lg:block">
          <span className="mr-1 inline-block align-middle">
            <Sparkles className="inline h-3 w-3" />
          </span>
          Earn 4.50% APY on up to $20K in savings with Plus¹
        </div>

        <div className="mb-6 flex flex-col gap-6 pt-2 lg:flex-row lg:items-start lg:justify-between lg:pt-1">
          <div className="space-y-4">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-sofi-ink shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-sofi-plus" />
              Rewards
              <span aria-hidden>→</span>
            </button>
            <h1 className="text-[32px] font-bold tracking-tight text-white sm:text-[40px]">
              Welcome back to SoFi
            </h1>
          </div>

          <div className="flex flex-wrap gap-5 text-white lg:pt-8">
            {QUICK_ACTIONS.map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                className="flex w-[72px] flex-col items-center gap-1.5 text-center"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center">
                  <Icon className="h-7 w-7" strokeWidth={1.5} />
                </span>
                <span className="text-[12px] font-medium leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.title} {...product} />
          ))}
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-white/80 px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10"
          >
            Explore more products
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
