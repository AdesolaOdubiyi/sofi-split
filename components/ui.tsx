"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import Link from "next/link";

export function PageHeader({
  title,
  eyebrow,
  subtitle,
  actions,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {subtitle ? <p className="mt-2 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 text-lg font-bold tracking-tight text-ink">{children}</h2>
  );
}

const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50";

export function PrimaryButton(
  props: ButtonHTMLAttributes<HTMLButtonElement> & {
    isLoading?: boolean;
    href?: string;
  },
) {
  const { isLoading, children, className = "", href, ...rest } = props;
  const cls = `${BUTTON_BASE} bg-accent text-white hover:bg-accent-deep active:scale-[0.98] ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button
      {...rest}
      disabled={rest.disabled || isLoading}
      className={cls}
    >
      {children}
    </button>
  );
}

export function SecondaryButton(
  props: ButtonHTMLAttributes<HTMLButtonElement> & { href?: string },
) {
  const { children, className = "", href, ...rest } = props;
  const cls = `${BUTTON_BASE} border border-line bg-white text-ink hover:border-accent hover:text-accent ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button {...rest} className={cls}>
      {children}
    </button>
  );
}

export function DangerButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { children, className = "", ...rest } = props;
  return (
    <button
      {...rest}
      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-muted transition-colors duration-150 hover:bg-warn-soft hover:text-warn ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1.5 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export const INPUT_CLASS =
  "w-full min-h-11 rounded-xl border border-line bg-white px-3.5 text-sm text-ink transition-colors duration-200 focus:border-accent focus:outline-none";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input {...rest} className={`${INPUT_CLASS} ${className}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = "", children, ...rest } = props;
  return (
    <select {...rest} className={`${INPUT_CLASS} ${className}`}>
      {children}
    </select>
  );
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", ...rest } = props;
  return (
    <textarea
      {...rest}
      className={`w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm transition-colors duration-200 focus:border-accent focus:outline-none ${className}`}
    />
  );
}

export function Banner({
  kind,
  children,
}: {
  kind: "success" | "error" | "warning";
  children: ReactNode;
}) {
  const styles = {
    success: "border-success/20 bg-success-soft text-success",
    error: "border-warn/20 bg-warn-soft text-warn",
    warning: "border-warn/20 bg-warn-soft text-warn",
  }[kind];
  return (
    <div
      role="status"
      className={`mb-6 rounded-2xl border px-4 py-3.5 text-sm ${styles}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
      <p className="text-sm font-semibold text-muted">{title}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink tabular-nums">
        {value}
      </p>
    </div>
  );
}
