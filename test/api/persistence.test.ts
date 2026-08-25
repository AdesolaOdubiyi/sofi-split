import { describe, expect, it } from "vitest";
import { createInMemorySplitRepository } from "@/repositories/in-memory-split-repository";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { createSplit, SourceType } from "@/services/create-split";
import { acceptSplit } from "@/services/accept-split";
import { SplitNotFoundError, InvalidSplitAllocationError } from "@/domain/split/errors";
import { mapDomainError } from "@/app/api/_lib/http";
import { ZodError, z } from "zod";

describe("API error mapping", () => {
  it("maps missing split to 404", async () => {
    const response = mapDomainError(new SplitNotFoundError("missing"));
    expect(response.status).toBe(404);
  });

  it("maps invalid allocation to 400", async () => {
    const response = mapDomainError(
      new InvalidSplitAllocationError("bad total"),
    );
    expect(response.status).toBe(400);
  });

  it("maps zod validation to 400", async () => {
    try {
      z.object({ title: z.string().min(1) }).parse({ title: "" });
    } catch (error) {
      const response = mapDomainError(error);
      expect(error).toBeInstanceOf(ZodError);
      expect(response.status).toBe(400);
    }
  });
});

describe("create/accept service contract used by routes", () => {
  it("rejects empty participants", async () => {
    const repo = createInMemorySplitRepository();
    const notifications = createMockNotificationService();
    await expect(
      createSplit(repo, notifications, {
        creatorId: "user_1",
        title: "Bad",
        source: SourceType.MANUAL,
        items: [],
        participants: [],
      }),
    ).rejects.toBeInstanceOf(InvalidSplitAllocationError);
  });

  it("happy path create + accept mirrors route handler flow", async () => {
    const repo = createInMemorySplitRepository();
    const notifications = createMockNotificationService();
    const payments = createMockPaymentGateway();

    const split = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Route Dinner",
      source: SourceType.MANUAL,
      explicitSharesCents: { user_2: 2500 },
      items: [],
      participants: [{ userId: "user_2" }],
    });

    const accepted = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
    });

    expect(accepted.status).toBe("SETTLED");
    expect(await repo.getSplitById("does-not-exist")).toBeNull();
  });
});
