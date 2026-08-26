"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PersonaSwitcher } from "@/components/demo/persona-switcher";
import {
  Activity,
  Bell,
  CircleHelp,
  Sparkles,
  UserRound,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", activeKey: "home" as const },
  { label: "Banking", href: null, activeKey: null },
  { label: "Split", href: "/split", activeKey: "split" as const, isNew: true },
  { label: "Smart Card", href: null, activeKey: null },
  { label: "Credit Card", href: null, activeKey: null },
  { label: "Invest", href: null, activeKey: null },
  { label: "Crypto", href: null, activeKey: null },
  { label: "Loans", href: null, activeKey: null },
  { label: "Coach Insights", href: null, activeKey: null },
  { label: "Insurance", href: null, activeKey: null },
  { label: "At Work", href: null, activeKey: null },
  { label: "Business", href: null, activeKey: null },
] as const;

function SofiLogo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-1.5" aria-label="SoFi Home">
      <span className="text-[22px] font-bold tracking-tight text-sofi-blue">
        SoFi
      </span>
      <span className="grid grid-cols-3 gap-[2px]" aria-hidden>
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className="h-[3px] w-[3px] rounded-[0.5px] bg-sofi-blue"
          />
        ))}
      </span>
    </Link>
  );
}

export function SofiHeader() {
  const pathname = usePathname();
  const active =
    pathname === "/split" || pathname.startsWith("/split/")
      ? "split"
      : pathname === "/"
        ? "home"
        : null;

  if (pathname.startsWith("/split/external-pay")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-sofi-border/80 bg-white">
      <div className="mx-auto flex h-[56px] max-w-[1440px] items-center gap-4 px-4 xl:px-6">
        <SofiLogo />

        <nav
          className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:flex"
          aria-label="Primary"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.activeKey !== null && item.activeKey === active;
            const className = [
              "relative whitespace-nowrap px-2 py-[18px] text-[13.5px] font-semibold text-sofi-ink transition-colors",
              isActive ? "text-sofi-ink" : "hover:text-sofi-blue-dark",
            ].join(" ");

            const content = (
              <>
                <span className="inline-flex items-center gap-1">
                  {item.label}
                  {"isNew" in item && item.isNew ? (
                    <span className="rounded-[3px] bg-[#e8f6fc] px-1 py-[1px] text-[9px] font-bold uppercase tracking-wide text-sofi-blue-dark">
                      New
                    </span>
                  ) : null}
                </span>
                {isActive ? (
                  <span className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-t-sm bg-sofi-ink" />
                ) : null}
              </>
            );

            if (item.href) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={className}
                  aria-current={isActive ? "page" : undefined}
                >
                  {content}
                </Link>
              );
            }

            return (
              <span
                key={item.label}
                className={`${className} cursor-default`}
                role="link"
                aria-disabled="true"
              >
                {content}
              </span>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <PersonaSwitcher />
          <UtilityIcon label="Activity">
            <Activity className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </UtilityIcon>
          <UtilityIcon label="Help">
            <CircleHelp className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </UtilityIcon>
          <UtilityIcon label="Notifications">
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </UtilityIcon>
          <UtilityIcon label="Account">
            <UserRound className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </UtilityIcon>

          <button
            type="button"
            className="ml-1 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-sofi-plus px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-sofi-plus-pill"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
            Get Plus
          </button>
        </div>
      </div>
    </header>
  );
}

function UtilityIcon({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-sofi-ink/80 hover:bg-black/[0.04]"
    >
      {children}
    </button>
  );
}
