"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PrimaryButton, SecondaryButton } from "@/components/ui";
import {
  DEMO_PERSONA_COOKIE,
  EXTERNAL_MAYA_REF,
  isDemoPersonaId,
} from "@/infrastructure/auth/current-user";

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
  const [isMaya, setIsMaya] = useState(false);

  useEffect(() => {
    const match = document.cookie
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${DEMO_PERSONA_COOKIE}=`));
    const raw = match
      ? decodeURIComponent(match.split("=").slice(1).join("="))
      : "";
    setIsMaya(isDemoPersonaId(raw) && raw === EXTERNAL_MAYA_REF);
  }, [pathname]);

  if (hideChrome) return <>{children}</>;

  const onTracker =
    pathname === "/split" ||
    (pathname.startsWith("/split/") && !pathname.startsWith("/split/create"));
  const onCreateFuture = pathname.startsWith("/split/create-future");
  const onCreate = pathname.startsWith("/split/create") && !onCreateFuture;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-paper text-ink">
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-6 py-2.5 lg:px-10">
          <p className="text-sm font-semibold text-ink">Split</p>
          <div className="ml-auto flex flex-wrap gap-2">
            <Link href="/split" className={pillClass(onTracker)}>
              Tracker
            </Link>
            {!isMaya ? (
              <Link href="/split/create" className={pillClass(onCreate)}>
                New split
              </Link>
            ) : null}
            {!isMaya ? (
              <Link
                href="/split/create-future"
                className={pillClass(onCreateFuture)}
              >
                Future split
              </Link>
            ) : null}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export { PrimaryButton, SecondaryButton };
