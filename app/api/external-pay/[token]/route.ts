import { createBackend } from "@/infrastructure/backend";
import { decodeExternalPayToken } from "@/lib/external-pay-token";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";
import { NextResponse } from "next/server";
import { SplitNotFoundError, ParticipantNotFoundError } from "@/domain/split/errors";

type RouteContext = { params: Promise<{ token: string }> };

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    const decoded = decodeExternalPayToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid pay link" }, { status: 400 });
    }
    const { repo } = await createBackend();
    const split = await repo.getSplitById(decoded.splitId);
    if (!split) throw new SplitNotFoundError(decoded.splitId);
    const participant = split.participants.find(
      (p) => p.id === decoded.participantId,
    );
    if (!participant) throw new ParticipantNotFoundError(decoded.participantId);
    if (participant.userId) {
      return NextResponse.json(
        { error: "This link is for non-SoFi payers only" },
        { status: 400 },
      );
    }
    return jsonOk({
      token,
      split: {
        id: split.id,
        title: split.title,
        note: split.note,
        receiptImageRef: split.receiptImageRef,
        totalAmountCents: split.totalAmountCents,
        items: split.items,
        status: split.status,
      },
      participant: {
        id: participant.id,
        externalContactRef: participant.externalContactRef,
        amountOwedCents: participant.amountOwedCents,
        amountPaidCents: participant.amountPaidCents,
        status: participant.status,
      },
    });
  } catch (error) {
    return mapDomainError(error);
  }
}
