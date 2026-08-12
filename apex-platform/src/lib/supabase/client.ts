/**
 * Supabase client — DISABLED.
 * This project now uses local MySQL via Prisma + JWT auth.
 * Stubs are exported so any leftover import doesn't crash at build time.
 */

export const supabase = null;
export const createServerSupabaseClient = () => null;

export type Database = {
  public: { Tables: Record<string, unknown> };
};
