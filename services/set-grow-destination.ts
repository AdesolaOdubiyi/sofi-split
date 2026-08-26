import { AuditAction, PayoutMethod, type SplitEvent } from "@/domain/split/types";
import {
  SplitNotFoundError,
  UnauthorizedSplitMutationError,
} from "@/domain/split/errors";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type SetGrowDestinationInput = {
  splitId: string;
  creatorId: string;
  payoutMethod: PayoutMethod;
};

/**
 * SoFi recipient (creator) chooses where reimbursements land after settlement.
 * Persisted as audit metadata for the demo — does not move real money.
 */
export async function setGrowDestination(
  repo: SplitRepository,
  input: SetGrowDestinationInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  if (split.creatorId !== input.creatorId) {
    throw new UnauthorizedSplitMutationError(
      "Only the split creator can choose a Grow destination",
    );
  }

  const receivedCents = split.participants.reduce(
    (sum, p) => sum + p.amountPaidCents,
    0,
  );
  if (receivedCents <= 0) {
    throw new UnauthorizedSplitMutationError(
      "Grow is available after at least one reimbursement lands",
    );
  }

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId: input.creatorId,
      action: AuditAction.GROW_DESTINATION_SELECTED,
      metadata: {
        payoutMethod: input.payoutMethod,
        receivedCents,
      },
    });

  return (await repo.getSplitById(split.id))!;
}
