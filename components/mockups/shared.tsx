import Link from "next/link";
import { money } from "@/lib/mockups/data";
import "@/design-mockups/sofi-tokens.css";

const DIRECTIONS = [
  { href: "/option-a", label: "A · Dashboard", desc: "Balances first" },
  { href: "/option-b", label: "B · Events", desc: "Trips & dinners" },
  { href: "/option-c", label: "C · Actions", desc: "Needs attention" },
] as const;

export function MockupShell({
  direction,
  children,
}: {
  direction: "a" | "b" | "c";
  children: React.ReactNode;
}) {
  return (
    <div className="mockup-page">
      <div className="border-b border-[var(--color-border)] bg-[var(--color-plus)] text-[var(--color-text-on-primary)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6">
          <p className="text-[12px] font-semibold tracking-wide">
            UI MOCKUPS · static only · no backend
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            {DIRECTIONS.map((d) => {
              const active = d.href === `/option-${direction}`;
              return (
                <Link
                  key={d.href}
                  href={d.href}
                  className={[
                    "rounded-full px-3 py-1 text-[12px] font-semibold transition-colors",
                    active
                      ? "bg-white text-[var(--color-plus)]"
                      : "bg-white/15 text-white hover:bg-white/25",
                  ].join(" ")}
                >
                  {d.label}
                </Link>
              );
            })}
            <Link
              href="/split"
              className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold text-white hover:bg-white/25"
            >
              Real /split
            </Link>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-[12px]";
  return (
    <span
      className={`inline-flex ${dim} items-center justify-center rounded-full bg-[var(--color-primary-soft)] font-bold text-[var(--color-link)]`}
    >
      {initials}
    </span>
  );
}

export function StatusPill({
  tone,
  children,
}: {
  tone: "success" | "warning" | "danger" | "neutral" | "info";
  children: React.ReactNode;
}) {
  const styles = {
    success: "bg-[var(--color-success-soft)] text-[var(--color-success)]",
    warning: "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
    danger: "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
    neutral: "bg-[var(--color-neutral-soft)] text-[var(--color-text-secondary)]",
    info: "bg-[var(--color-primary-soft)] text-[var(--color-link)]",
  } as const;
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export function PrimaryButton({
  children,
  href,
}: {
  children: React.ReactNode;
  href?: string;
}) {
  const className =
    "inline-flex items-center justify-center rounded-full bg-[var(--color-plus)] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:opacity-90";
  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={className}>
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  href,
}: {
  children: React.ReactNode;
  href?: string;
}) {
  const className =
    "inline-flex items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-white px-5 py-2.5 text-[14px] font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]";
  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={className}>
      {children}
    </button>
  );
}

export function LinkButton({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="text-[14px] font-semibold text-[var(--color-link)] hover:underline"
    >
      {children}
    </Link>
  );
}

export function Money({
  cents,
  className = "",
}: {
  cents: number;
  className?: string;
}) {
  return <span className={`money ${className}`}>{money(cents)}</span>;
}

export function FlowNav({
  base,
  current,
}: {
  base: string;
  current: string;
}) {
  const links = [
    { href: base, label: "Tracker" },
    { href: `${base}/create`, label: "Create" },
    { href: `${base}/review`, label: "Review / Accept" },
    { href: `${base}/detail/cava`, label: "Detail" },
    { href: `${base}/accept-future`, label: "Future Accept" },
  ];
  return (
    <div className="mb-6 flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4">
      {links.map((l) => {
        const active = current === l.href || (l.href !== base && current.startsWith(l.href));
        return (
          <Link
            key={l.href}
            href={l.href}
            className={[
              "rounded-full px-3 py-1.5 text-[12px] font-semibold",
              active
                ? "bg-[var(--color-plus)] text-white"
                : "bg-white text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border)] hover:text-[var(--color-text-primary)]",
            ].join(" ")}
          >
            {l.label}
          </Link>
        );
      })}
    </div>
  );
}
