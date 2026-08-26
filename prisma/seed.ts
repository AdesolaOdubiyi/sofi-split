import { prisma } from "@/repositories/prisma-split-repository";
import { SEED_USERS } from "@/infrastructure/auth/current-user";

/**
 * Cold-start demo seed: personas only.
 * Tracker starts empty — Act 1/4 create splits live via the UI.
 */
async function main() {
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

  console.log("Seed complete (cold start):");
  console.log("- users:", SEED_USERS.length);
  console.log("- splits: 0 (build the demo from empty Tracker)");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
