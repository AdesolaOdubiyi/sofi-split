"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PrimaryButton, SecondaryButton } from "@/components/ui";

function pillClass(active: boolean) {
  return [
    "inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold transition-colors",
    active
      ? "bg-accent text-white hover:bg-accent-deep"
      : "border border-line bg-white text-ink hover:border-accent hover:text-accent",
  ].join(" ");
}

export function SplitShell({
  children,
  hideChrome = false,
}: {
  children: React.ReactNode;
  hideChrome?: boolean;
}) {
  const pathname = usePathname();
  if (hideChrome) return <>{children}</>;

  const onTracker =
    pathname === "/split" ||
    (pathname.startsWith("/split/") && !pathname.startsWith("/split/create"));
  const onCreate = pathname.startsWith("/split/create");

  return (
    <div className="min-h-[calc(100vh-56px)] bg-paper text-ink">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 py-2.5 lg:px-10">
          <p className="text-sm font-semibold text-ink">Split</p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Link href="/split" className={pillClass(onTracker)}>
              Tracker
            </Link>
            <Link href="/split/create" className={pillClass(onCreate)}>
              New split
            </Link>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export { PrimaryButton, SecondaryButton };
