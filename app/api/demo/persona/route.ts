import { z } from "zod";
import {
  DEMO_PERSONA_COOKIE,
  isDemoPersonaId,
  STORY_PERSONAS,
} from "@/infrastructure/auth/current-user";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";
import { NextResponse } from "next/server";

export async function GET() {
  return jsonOk({ personas: STORY_PERSONAS });
}

const bodySchema = z.object({
  userId: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    if (!isDemoPersonaId(body.userId)) {
      return NextResponse.json(
        { error: "Unknown demo persona" },
        { status: 400 },
      );
    }
    const persona = STORY_PERSONAS.find((p) => p.id === body.userId)!;
    const response = jsonOk({ userId: body.userId, persona });
    response.cookies.set(DEMO_PERSONA_COOKIE, body.userId, {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (error) {
    return mapDomainError(error);
  }
}
