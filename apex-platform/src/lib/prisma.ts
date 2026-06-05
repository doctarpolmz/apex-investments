import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

/**
 * Prisma Client Configuration
 * 
 * Connection Flow:
 * 1. App connects to Supabase Pooler (postgres://... port 6543)
 * 2. Pooler manages connection pooling automatically
 * 3. Uses PostgreSQL binary engine (default, no adapter needed)
 * 4. Singleton pattern prevents connection exhaustion in dev
 */
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    // Log queries in development, errors only in production
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
  });

// Prevent multiple Prisma instances in development hot reloads
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
