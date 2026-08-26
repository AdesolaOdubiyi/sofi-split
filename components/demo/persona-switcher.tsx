"use client";

import { useEffect, useState, useTransition } from "react";
import {
  STORY_PERSONAS,
  type DemoPersonaId,
  isDemoPersonaId,
} from "@/infrastructure/auth/current-user";
import { setDemoPersona } from "@/lib/api/client";

const COOKIE = "sofi_demo_persona";

function readCookie(): DemoPersonaId {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  const raw = match ? decodeURIComponent(match.split("=").slice(1).join("=")) : "";
  return isDemoPersonaId(raw) ? raw : "user_1";
}

export function PersonaSwitcher() {
  const [persona, setPersona] = useState<DemoPersonaId>("user_1");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setPersona(readCookie());
  }, []);

  async function onChange(next: DemoPersonaId) {
    setPersona(next);
    startTransition(async () => {
      await setDemoPersona(next);
      window.location.href = "/split";
    });
  }

  return (
    <label className="flex items-center gap-1.5 text-[12px] font-semibold text-sofi-ink">
      <span className="hidden text-sofi-muted sm:inline">Viewing as</span>
      <select
        value={persona}
        disabled={pending}
        onChange={(e) => onChange(e.target.value as DemoPersonaId)}
        className="max-w-[180px] rounded-full border border-sofi-border bg-white py-1.5 pl-3 pr-7 text-[12px] font-semibold text-sofi-ink"
        aria-label="Viewing as"
      >
        {STORY_PERSONAS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </label>
  );
}
