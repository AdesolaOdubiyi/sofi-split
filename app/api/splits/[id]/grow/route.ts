import { z } from "zod";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { setGrowDestination } from "@/services/set-grow-destination";
import { PayoutMethod } from "@/domain/split/types";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

const schema = z.object({
  payoutMethod: z.nativeEnum(PayoutMethod),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = schema.parse(await request.json());
    const { repo } = await createBackend();
    const split = await setGrowDestination(repo, {
      splitId: id,
      creatorId: resolveUserIdFromRequest(request),
      payoutMethod: body.payoutMethod,
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
