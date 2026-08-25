import { describe, expect, it } from "vitest";
import { allocateSplitShares } from "@/domain/split/calculations";
import { InvalidSplitAllocationError } from "@/domain/split/errors";

describe("allocateSplitShares", () => {
  it("assigns a single-participant item fully to that participant", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Burger",
          amountCents: 1200,
          assignedParticipantIds: ["p1"],
        },
      ],
      participantIds: ["p1"],
      taxCents: 0,
      tipCents: 0,
    });

    expect(result.shares).toEqual([{ participantId: "p1", amountCents: 1200 }]);
    expect(result.totalCents).toBe(1200);
  });

  it("splits a shared item evenly across assigned participants", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Pizza",
          amountCents: 3000,
          assignedParticipantIds: ["p1", "p2", "p3"],
        },
      ],
      participantIds: ["p1", "p2", "p3"],
      taxCents: 0,
      tipCents: 0,
    });

    expect(result.shares.map((s) => s.amountCents).sort()).toEqual([
      1000, 1000, 1000,
    ]);
    expect(result.totalCents).toBe(3000);
  });

  it("allocates tax proportionally to assigned item subtotals", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Steak",
          amountCents: 8000,
          assignedParticipantIds: ["p1"],
        },
        {
          description: "Salad",
          amountCents: 2000,
          assignedParticipantIds: ["p2"],
        },
      ],
      participantIds: ["p1", "p2"],
      taxCents: 1000,
      tipCents: 0,
    });

    const byId = Object.fromEntries(
      result.shares.map((s) => [s.participantId, s.amountCents]),
    );
    expect(byId.p1).toBe(8800);
    expect(byId.p2).toBe(2200);
    expect(result.totalCents).toBe(11000);
  });

  it("allocates tip proportionally to assigned item subtotals", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Entree",
          amountCents: 6000,
          assignedParticipantIds: ["p1"],
        },
        {
          description: "App",
          amountCents: 4000,
          assignedParticipantIds: ["p2"],
        },
      ],
      participantIds: ["p1", "p2"],
      taxCents: 0,
      tipCents: 2000,
    });

    const byId = Object.fromEntries(
      result.shares.map((s) => [s.participantId, s.amountCents]),
    );
    expect(byId.p1).toBe(7200);
    expect(byId.p2).toBe(4800);
    expect(result.totalCents).toBe(12000);
  });

  it("reconciles shares exactly to transaction total", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Shared appetizer",
          amountCents: 1500,
          assignedParticipantIds: ["p1", "p2"],
        },
        {
          description: "Main",
          amountCents: 2500,
          assignedParticipantIds: ["p1"],
        },
      ],
      participantIds: ["p1", "p2"],
      taxCents: 400,
      tipCents: 600,
    });

    const sum = result.shares.reduce((acc, s) => acc + s.amountCents, 0);
    expect(sum).toBe(result.totalCents);
    expect(result.totalCents).toBe(5000);
  });

  it("assigns one-cent remainder deterministically to the first participant by id order", () => {
    const result = allocateSplitShares({
      items: [
        {
          description: "Odd pizza",
          amountCents: 1001,
          assignedParticipantIds: ["p2", "p1"],
        },
      ],
      participantIds: ["p1", "p2"],
      taxCents: 0,
      tipCents: 0,
    });

    const byId = Object.fromEntries(
      result.shares.map((s) => [s.participantId, s.amountCents]),
    );
    expect(byId.p1 + byId.p2).toBe(1001);
    // Remainder goes to lexicographically first assigned id among those sharing
    expect(byId.p1).toBe(501);
    expect(byId.p2).toBe(500);
  });

  it("rejects negative amounts", () => {
    expect(() =>
      allocateSplitShares({
        items: [
          {
            description: "Bad",
            amountCents: -100,
            assignedParticipantIds: ["p1"],
          },
        ],
        participantIds: ["p1"],
        taxCents: 0,
        tipCents: 0,
      }),
    ).toThrow(InvalidSplitAllocationError);
  });

  it("rejects items with no assignees", () => {
    expect(() =>
      allocateSplitShares({
        items: [
          {
            description: "Orphan",
            amountCents: 500,
            assignedParticipantIds: [],
          },
        ],
        participantIds: ["p1"],
        taxCents: 0,
        tipCents: 0,
      }),
    ).toThrow(InvalidSplitAllocationError);
  });

  it("rejects when assignee is not a known participant", () => {
    expect(() =>
      allocateSplitShares({
        items: [
          {
            description: "Ghost",
            amountCents: 500,
            assignedParticipantIds: ["unknown"],
          },
        ],
        participantIds: ["p1"],
        taxCents: 0,
        tipCents: 0,
      }),
    ).toThrow(InvalidSplitAllocationError);
  });
});
