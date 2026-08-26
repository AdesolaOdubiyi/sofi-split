import { createBackend } from "@/infrastructure/backend";
import { EXTERNAL_MAYA_REF } from "@/infrastructure/auth/current-user";
import { encodeExternalPayToken } from "@/lib/external-pay-token";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";
import { ParticipantStatus } from "@/domain/split/types";

/**
 * Inbox for Maya (non-SoFi): payment requests keyed by externalContactRef.
 */
export async function GET() {
  try {
    const { repo, prisma } = await createBackend();
    const rows = await prisma.participant.findMany({
      where: { externalContactRef: EXTERNAL_MAYA_REF },
      select: { id: true, splitEventId: true },
    });

    const items = [];
    for (const row of rows) {
      const split = await repo.getSplitById(row.splitEventId);
      if (!split) continue;
      const participant = split.participants.find((p) => p.id === row.id);
      if (!participant) continue;
      items.push({
        splitId: split.id,
        title: split.title,
        note: split.note,
        amountOwedCents: participant.amountOwedCents,
        amountPaidCents: participant.amountPaidCents,
        status: participant.status,
        token: encodeExternalPayToken(split.id, participant.id),
        needsPay: participant.status === ParticipantStatus.AWAITING_ACCEPTANCE,
      });
    }

    items.sort((a, b) => Number(b.needsPay) - Number(a.needsPay));
    return jsonOk({ contactRef: EXTERNAL_MAYA_REF, items });
  } catch (error) {
    return mapDomainError(error);
  }
}
