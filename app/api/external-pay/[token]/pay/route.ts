import { createBackend } from "@/infrastructure/backend";
import { decodeExternalPayToken } from "@/lib/external-pay-token";
import { acceptSplit } from "@/services/accept-split";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";
import { NextResponse } from "next/server";
import { PayoutMethod } from "@/domain/split/types";

type RouteContext = { params: Promise<{ token: string }> };

/** Mock bank connect + pay for non-SoFi external participants. No Grow. */
export async function POST(_request: Request, context: RouteContext) {
  try {
    const { token } = await context.params;
    const decoded = decodeExternalPayToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid pay link" }, { status: 400 });
    }
    const { repo, payments, notifications } = await createBackend();
    const split = await repo.getSplitById(decoded.splitId);
    if (!split) {
      return NextResponse.json({ error: "Split not found" }, { status: 404 });
    }
    const participant = split.participants.find(
      (p) => p.id === decoded.participantId,
    );
    if (!participant || participant.userId) {
      return NextResponse.json(
        { error: "Invalid external participant" },
        { status: 400 },
      );
    }

    const updated = await acceptSplit(repo, payments, notifications, {
      splitId: decoded.splitId,
      participantId: decoded.participantId,
      payoutMethod: PayoutMethod.CHECKING,
    });

    return jsonOk({
      ok: true,
      splitId: updated.id,
      status: updated.status,
      participant: updated.participants.find((p) => p.id === decoded.participantId),
    });
  } catch (error) {
    return mapDomainError(error);
  }
}
