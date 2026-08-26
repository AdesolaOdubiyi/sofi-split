export const CURRENT_USER_ID = "user_1";

export const DEMO_PERSONA_COOKIE = "sofi_demo_persona";

export const SEED_USERS = [
  { id: "user_1", name: "Alex Rivera", email: "alex@sofi.example", initials: "AR" },
  { id: "user_2", name: "Jordan Lee", email: "jordan@sofi.example", initials: "JL" },
  { id: "user_3", name: "Chris Patel", email: "chris@sofi.example", initials: "CP" },
  { id: "user_4", name: "Sam Nguyen", email: "sam@sofi.example", initials: "SN" },
] as const;

export type SeedUserId = (typeof SEED_USERS)[number]["id"];

export function isSeedUserId(value: string): value is SeedUserId {
  return SEED_USERS.some((u) => u.id === value);
}

/** Validate a raw cookie value; unknown ids fall back to Alex. */
export function parsePersonaCookie(raw: string | undefined | null): SeedUserId {
  if (raw && isSeedUserId(raw)) return raw;
  return CURRENT_USER_ID;
}

/** Parse Cookie request header for the demo persona. */
export function resolveUserIdFromCookieHeader(
  cookieHeader: string | null | undefined,
): SeedUserId {
  if (!cookieHeader) return CURRENT_USER_ID;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [name, ...rest] = part.trim().split("=");
    if (name === DEMO_PERSONA_COOKIE) {
      return parsePersonaCookie(rest.join("="));
    }
  }
  return CURRENT_USER_ID;
}

export function resolveUserIdFromRequest(request: Request): SeedUserId {
  return resolveUserIdFromCookieHeader(request.headers.get("cookie"));
}

/** @deprecated Prefer resolveUserIdFromRequest in API routes. */
export function getCurrentUserId(): string {
  return CURRENT_USER_ID;
}

export function getSeedUser(id: string) {
  return SEED_USERS.find((u) => u.id === id) ?? SEED_USERS[0];
}
