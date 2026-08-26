export const CURRENT_USER_ID = "user_1";

export const DEMO_PERSONA_COOKIE = "sofi_demo_persona";

/** Non-SoFi guest used in the dinner demo (external pay flow). */
export const EXTERNAL_MAYA_REF = "ext:maya";

export const SEED_USERS = [
  { id: "user_1", name: "Alex Rivera", email: "alex@sofi.example", initials: "AR" },
  { id: "user_2", name: "Jordan Lee", email: "jordan@sofi.example", initials: "JL" },
  { id: "user_3", name: "Chris Patel", email: "chris@sofi.example", initials: "CP" },
  { id: "user_4", name: "Sam Nguyen", email: "sam@sofi.example", initials: "SN" },
] as const;

export type SeedUserId = (typeof SEED_USERS)[number]["id"];

/** Cast for the judge story: Alex (host), Jordan (SoFi), Maya (not on SoFi). */
export const STORY_PERSONAS = [
  {
    id: "user_1" as const,
    name: "Alex",
    label: "Alex · SoFi",
    sofi: true,
  },
  {
    id: "user_2" as const,
    name: "Jordan",
    label: "Jordan · SoFi",
    sofi: true,
  },
  {
    id: EXTERNAL_MAYA_REF,
    name: "Maya",
    label: "Maya · not on SoFi",
    sofi: false,
  },
] as const;

export type DemoPersonaId = SeedUserId | typeof EXTERNAL_MAYA_REF;

export function isSeedUserId(value: string): value is SeedUserId {
  return SEED_USERS.some((u) => u.id === value);
}

export function isDemoPersonaId(value: string): value is DemoPersonaId {
  return isSeedUserId(value) || value === EXTERNAL_MAYA_REF;
}

export function isExternalMaya(value: string | null | undefined): boolean {
  return value === EXTERNAL_MAYA_REF;
}

/** Validate cookie; unknown → Alex. */
export function parsePersonaCookie(raw: string | undefined | null): DemoPersonaId {
  if (raw && isDemoPersonaId(raw)) return raw;
  return CURRENT_USER_ID;
}

export function resolvePersonaFromCookieHeader(
  cookieHeader: string | null | undefined,
): DemoPersonaId {
  if (!cookieHeader) return CURRENT_USER_ID;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [name, ...rest] = part.trim().split("=");
    if (name === DEMO_PERSONA_COOKIE) {
      return parsePersonaCookie(decodeURIComponent(rest.join("=")));
    }
  }
  return CURRENT_USER_ID;
}

/** SoFi member id for API routes — Maya falls back to Alex for create-only guards. */
export function resolveUserIdFromCookieHeader(
  cookieHeader: string | null | undefined,
): SeedUserId {
  const persona = resolvePersonaFromCookieHeader(cookieHeader);
  if (isSeedUserId(persona)) return persona;
  return CURRENT_USER_ID;
}

export function resolveUserIdFromRequest(request: Request): SeedUserId {
  return resolveUserIdFromCookieHeader(request.headers.get("cookie"));
}

export function resolvePersonaFromRequest(request: Request): DemoPersonaId {
  return resolvePersonaFromCookieHeader(request.headers.get("cookie"));
}

/** @deprecated Prefer resolveUserIdFromRequest in API routes. */
export function getCurrentUserId(): string {
  return CURRENT_USER_ID;
}

export function getSeedUser(id: string) {
  return SEED_USERS.find((u) => u.id === id) ?? SEED_USERS[0];
}
