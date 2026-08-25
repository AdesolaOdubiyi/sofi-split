import { InvalidSplitAllocationError } from "@/domain/split/errors";

export type AllocationItemInput = {
  description: string;
  amountCents: number;
  assignedParticipantIds: string[];
};

export type AllocateSplitSharesInput = {
  items: AllocationItemInput[];
  participantIds: string[];
  taxCents: number;
  tipCents: number;
};

export type ParticipantShare = {
  participantId: string;
  amountCents: number;
};

export type AllocateSplitSharesResult = {
  shares: ParticipantShare[];
  totalCents: number;
  itemSubtotalCents: number;
};

/**
 * Allocate item, tax, and tip shares in integer cents.
 * One-cent remainders go to the lexicographically first assignee in each split.
 */
export function allocateSplitShares(
  input: AllocateSplitSharesInput,
): AllocateSplitSharesResult {
  validateAllocationInput(input);

  const itemSubtotalCents = input.items.reduce(
    (sum, item) => sum + item.amountCents,
    0,
  );
  const totalCents = itemSubtotalCents + input.taxCents + input.tipCents;

  const itemShares = allocateItems(input.items);
  const taxShares = allocateProportionally(
    input.taxCents,
    itemShares,
    input.participantIds,
  );
  const tipShares = allocateProportionally(
    input.tipCents,
    itemShares,
    input.participantIds,
  );

  const shares = input.participantIds.map((participantId) => ({
    participantId,
    amountCents:
      (itemShares.get(participantId) ?? 0) +
      (taxShares.get(participantId) ?? 0) +
      (tipShares.get(participantId) ?? 0),
  }));

  const allocated = shares.reduce((sum, share) => sum + share.amountCents, 0);
  if (allocated !== totalCents) {
    throw new InvalidSplitAllocationError(
      `Share total ${allocated} does not reconcile to ${totalCents}`,
    );
  }

  return { shares, totalCents, itemSubtotalCents };
}

function validateAllocationInput(input: AllocateSplitSharesInput): void {
  const known = new Set(input.participantIds);

  if (input.taxCents < 0 || input.tipCents < 0) {
    throw new InvalidSplitAllocationError("Tax and tip cannot be negative");
  }

  for (const item of input.items) {
    if (item.amountCents < 0) {
      throw new InvalidSplitAllocationError(
        `Item "${item.description}" has a negative amount`,
      );
    }
    if (item.assignedParticipantIds.length === 0) {
      throw new InvalidSplitAllocationError(
        `Item "${item.description}" has no assignees`,
      );
    }
    for (const assignee of item.assignedParticipantIds) {
      if (!known.has(assignee)) {
        throw new InvalidSplitAllocationError(
          `Assignee "${assignee}" is not a participant`,
        );
      }
    }
  }
}

function allocateItems(
  items: AllocationItemInput[],
): Map<string, number> {
  const shares = new Map<string, number>();

  for (const item of items) {
    const assignees = [...item.assignedParticipantIds].sort();
    const base = Math.floor(item.amountCents / assignees.length);
    let remainder = item.amountCents - base * assignees.length;

    for (const participantId of assignees) {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      shares.set(participantId, (shares.get(participantId) ?? 0) + base + extra);
    }
  }

  return shares;
}

function allocateProportionally(
  amountCents: number,
  itemShares: Map<string, number>,
  participantIds: string[],
): Map<string, number> {
  const result = new Map<string, number>();
  if (amountCents === 0) {
    for (const id of participantIds) result.set(id, 0);
    return result;
  }

  const itemTotal = [...itemShares.values()].reduce((a, b) => a + b, 0);
  if (itemTotal === 0) {
    throw new InvalidSplitAllocationError(
      "Cannot allocate tax/tip when item subtotal is zero",
    );
  }

  // Floor each share, then distribute remainder by sorted participant id
  let allocated = 0;
  const floors: Array<{ id: string; floor: number; remainderWeight: number }> =
    [];

  for (const id of participantIds) {
    const weight = itemShares.get(id) ?? 0;
    const exact = (amountCents * weight) / itemTotal;
    const floor = Math.floor(exact);
    floors.push({ id, floor, remainderWeight: exact - floor });
    allocated += floor;
  }

  let remainder = amountCents - allocated;
  // Deterministic: highest fractional remainder first, then id
  floors.sort((a, b) => {
    if (b.remainderWeight !== a.remainderWeight) {
      return b.remainderWeight - a.remainderWeight;
    }
    return a.id.localeCompare(b.id);
  });

  for (const entry of floors) {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    result.set(entry.id, entry.floor + extra);
  }

  return result;
}
