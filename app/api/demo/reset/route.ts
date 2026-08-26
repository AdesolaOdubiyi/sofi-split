import { createBackend } from "@/infrastructure/backend";
import { SEED_USERS } from "@/infrastructure/auth/current-user";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

/** Wipe splits and restore personas — judge-friendly "Start over". */
export async function POST() {
  try {
    const { prisma } = await createBackend();
    await prisma.paymentRecord.deleteMany();
    await prisma.auditEvent.deleteMany();
    await prisma.splitItem.deleteMany();
    await prisma.participant.deleteMany();
    await prisma.splitEvent.deleteMany();
    await prisma.user.deleteMany();

    for (const user of SEED_USERS) {
      await prisma.user.create({
        data: { id: user.id, name: user.name, email: user.email },
      });
    }

    return jsonOk({ ok: true, users: SEED_USERS.length, splits: 0 });
  } catch (error) {
    return mapDomainError(error);
  }
}
