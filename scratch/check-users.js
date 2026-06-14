const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const users = await prisma.user.findMany({
    select: { id: true, username: true, role: true, cabang: true }
  });
  console.log("USERS IN DB:", users);
  const branches = await prisma.cabang.findMany();
  console.log("BRANCHES IN DB:", branches);
}
main().catch(console.error).finally(() => prisma.$disconnect());
