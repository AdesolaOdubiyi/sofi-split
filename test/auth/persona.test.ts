import { describe, expect, it } from "vitest";
import {
  DEMO_PERSONA_COOKIE,
  parsePersonaCookie,
  resolveUserIdFromCookieHeader,
  SEED_USERS,
} from "@/infrastructure/auth/current-user";

describe("demo persona resolution", () => {
  it("defaults to Alex (user_1) when cookie is missing", () => {
    expect(resolveUserIdFromCookieHeader(null)).toBe("user_1");
    expect(resolveUserIdFromCookieHeader("")).toBe("user_1");
  });

  it("returns selected SEED_USERS id from cookie header", () => {
    expect(
      resolveUserIdFromCookieHeader(`${DEMO_PERSONA_COOKIE}=user_2; Path=/`),
    ).toBe("user_2");
    expect(parsePersonaCookie("user_3")).toBe("user_3");
  });

  it("ignores unknown persona ids and falls back to user_1", () => {
    expect(parsePersonaCookie("user_hacker")).toBe("user_1");
    expect(
      resolveUserIdFromCookieHeader(`${DEMO_PERSONA_COOKIE}=not_a_user`),
    ).toBe("user_1");
  });

  it("treats Maya external persona as cookie value but SoFi APIs fall back to Alex", () => {
    expect(parsePersonaCookie("ext:maya")).toBe("ext:maya");
    expect(
      resolveUserIdFromCookieHeader(`${DEMO_PERSONA_COOKIE}=ext%3Amaya`),
    ).toBe("user_1");
  });

  it("exposes seed users for the database", () => {
    expect(SEED_USERS.map((u) => u.id)).toEqual([
      "user_1",
      "user_2",
      "user_3",
      "user_4",
    ]);
  });
});
