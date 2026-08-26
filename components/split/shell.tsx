"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { PrimaryButton, SecondaryButton } from "@/components/ui";

function pillClass(active: boolean) {
  return [
    "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold transition-colors",
    active
      ? "bg-accent text-white hover:bg-accent-deep"
      : "border border-line bg-white text-ink hover:border-accent hover:text-accent",
  ].join(" ");
}

function SplitNavPills() {
  const pathname = usePathname();
  const search = useSearchParams();
  const mode = search.get("mode");

  const onTracker =
    pathname === "/split" ||
    (pathname.startsWith("/split/") &&
      !pathname.startsWith("/split/create") &&
      !pathname.startsWith("/split/external-pay"));
  const onCreateImmediate =
    pathname.startsWith("/split/create") && mode !== "future";
  const onCreateFuture =
    pathname.startsWith("/split/create") && mode === "future";

  return (
    <div className="ml-auto flex flex-wrap gap-2">
      <Link href="/split" className={pillClass(onTracker)}>
        Tracker
      </Link>
      <Link href="/split/create" className={pillClass(onCreateImmediate)}>
        Split This
      </Link>
      <Link
        href="/split/create?mode=future"
        className={pillClass(onCreateFuture)}
      >
        Future
      </Link>
    </div>
  );
}

export function SplitShell({
  children,
  hideChrome = false,
}: {
  children: React.ReactNode;
  hideChrome?: boolean;
}) {
  if (hideChrome) return <>{children}</>;
  return (
    <div className="min-h-[calc(100vh-56px)] bg-paper text-ink">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 py-2.5 lg:px-10">
          <p className="text-xs font-semibold text-muted">
            SoFi Split · demo — use persona switcher in the header
          </p>
          <Suspense
            fallback={
              <div className="ml-auto flex flex-wrap gap-2">
                <span className={pillClass(false)}>Tracker</span>
                <span className={pillClass(false)}>Split This</span>
                <span className={pillClass(false)}>Future</span>
              </div>
            }
          >
            <SplitNavPills />
          </Suspense>
        </div>
      </div>
      {children}
    </div>
  );
}

export { PrimaryButton, SecondaryButton };
