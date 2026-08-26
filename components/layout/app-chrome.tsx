"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SofiHeader } from "@/components/layout/sofi-header";
import { SofiFooter } from "@/components/layout/sofi-footer";

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const external = pathname.startsWith("/split/external-pay");
  return (
    <>
      {!external ? <SofiHeader /> : null}
      <main>{children}</main>
      {!external ? <SofiFooter /> : null}
    </>
  );
}
