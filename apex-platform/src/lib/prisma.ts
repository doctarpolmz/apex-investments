// Ensure Prisma uses the binary engine when running locally (Prisma v7+)
if (!process.env.PRISMA_CLIENT_ENGINE_TYPE) {
  process.env.PRISMA_CLIENT_ENGINE_TYPE = 'binary';
}

const { PrismaClient } = require('@prisma/client');

let prisma: any;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // Reuse prisma instance in development to avoid connection pool exhaustion
  const globalForPrisma = global as unknown as { prisma: any };
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: ['query'],
    });
  }
  prisma = globalForPrisma.prisma;
}

export { prisma };
