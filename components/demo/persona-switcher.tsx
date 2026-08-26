"use client";

import { useEffect, useState, useTransition } from "react";
import { SEED_USERS, type SeedUserId } from "@/infrastructure/auth/current-user";
import { setDemoPersona } from "@/lib/api/client";

const COOKIE = "sofi_demo_persona";

/** Primary story cast — Alex creates, Jordan pays. */
const STORY_USERS = SEED_USERS.filter(
  (u) => u.id === "user_1" || u.id === "user_2",
);

function readCookie(): SeedUserId {
  if (typeof document === "undefined") return "user_1";
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  const value = match?.split("=")[1];
  if (SEED_USERS.some((u) => u.id === value)) return value as SeedUserId;
  return "user_1";
}

export function PersonaSwitcher() {
  const [userId, setUserId] = useState<SeedUserId>("user_1");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setUserId(readCookie());
  }, []);

  async function onChange(next: SeedUserId) {
    setUserId(next);
    startTransition(async () => {
      await setDemoPersona(next);
      window.location.reload();
    });
  }

  return (
    <label className="flex items-center gap-1.5 text-[12px] font-semibold text-sofi-ink">
      <span className="hidden text-sofi-muted sm:inline">Viewing as</span>
      <select
        value={userId}
        disabled={pending}
        onChange={(e) => onChange(e.target.value as SeedUserId)}
        className="max-w-[150px] rounded-full border border-sofi-border bg-white py-1.5 pl-3 pr-7 text-[12px] font-semibold text-sofi-ink"
        aria-label="Viewing as"
      >
        {STORY_USERS.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name.split(" ")[0]}
          </option>
        ))}
      </select>
    </label>
  );
}
