// Ensure Prisma uses the binary engine when running locally (Prisma v7+)
if (!process.env.PRISMA_CLIENT_ENGINE_TYPE) {
  process.env.PRISMA_CLIENT_ENGINE_TYPE = 'binary';
}

const { PrismaClient } = require('@prisma/client');

// Try to load the official Postgres adapter for Prisma v7+ when available
let PrismaAdapterFactory: any = null;
try {
  PrismaAdapterFactory = require('@prisma/adapter-pg').PrismaPg;
} catch (e) {
  // adapter not installed — we'll fall back to default constructor
}

function createPrismaClient(opts: any = {}) {
  if (PrismaAdapterFactory && process.env.DATABASE_URL) {
    const adapter = new PrismaAdapterFactory({ connectionString: process.env.DATABASE_URL });
    return new PrismaClient({ ...opts, adapter });
  }

  return new PrismaClient(opts);
}

let prisma: any;

if (process.env.NODE_ENV === 'production') {
  prisma = createPrismaClient();
} else {
  // Reuse prisma instance in development to avoid connection pool exhaustion
  const globalForPrisma = global as unknown as { prisma: any };
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient({ log: ['query'] });
  }
  prisma = globalForPrisma.prisma;
}

export { prisma };
