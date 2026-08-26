import type { ReactNode } from "react";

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
  children: ReactNode;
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

export function Money({
  cents,
  className = "",
}: {
  cents: number;
  className?: string;
}) {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
