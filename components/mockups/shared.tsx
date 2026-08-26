import Link from "next/link";
import { money } from "@/lib/mockups/data";
import { PrimaryButton, SecondaryButton } from "@/components/ui";

export function MockupShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-56px)] bg-paper text-ink">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 py-2.5 lg:px-10">
          <p className="text-xs font-semibold text-muted">
            UI mockup · dashboard · static
          </p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Link
              href="/split"
              className="inline-flex min-h-8 items-center rounded-full bg-accent px-3.5 text-xs font-semibold text-white hover:bg-accent-deep"
            >
              Tracker
            </Link>
            <Link
              href="/split"
              className="inline-flex min-h-8 items-center rounded-full border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:border-accent hover:text-accent"
            >
              Split hub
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
  const dim = size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  return (
    <span
      className={`inline-flex ${dim} items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-deep`}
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
    success: "bg-success-soft text-success",
    warning: "bg-warn-soft text-warn",
    danger: "bg-warn-soft text-warn",
    neutral: "bg-paper text-muted",
    info: "bg-accent-soft text-accent-deep",
  } as const;
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[tone]}`}
    >
      {children}
    </span>
  );
}

export { PrimaryButton, SecondaryButton };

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
      className="text-sm font-semibold text-accent underline-offset-4 hover:underline"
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
  return <span className={`tabular-nums ${className}`}>{money(cents)}</span>;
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
    { href: `${base}/grow`, label: "Grow $" },
    { href: `${base}/external-pay`, label: "External Pay" },
  ];
  return (
    <nav className="mb-8 flex flex-wrap gap-2">
      {links.map((l) => {
        const active =
          current === l.href || (l.href !== base && current.startsWith(l.href));
        return (
          <Link
            key={l.href}
            href={l.href}
            className={[
              "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold transition-colors duration-150",
              active
                ? "bg-accent text-white"
                : "border border-line bg-white text-muted hover:border-accent hover:text-accent",
            ].join(" ")}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
