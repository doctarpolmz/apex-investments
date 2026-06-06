// Apex Investment Syndicate Platform — Prisma Seed
// Run: npm run db:seed
// This seed file creates only essential infrastructure (roles, committees, etc.)
// All user/member data is created via real registration through the web UI

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Apex Investment Syndicate Platform...');

  // ── Roles ──────────────────────────────────────────────────
  const roles = await Promise.all([
    prisma.role.upsert({ where: { name: 'SUPER_ADMIN' }, update: {}, create: { name: 'SUPER_ADMIN', description: 'Full system access', level: 100 } }),
    prisma.role.upsert({ where: { name: 'CHAIRPERSON' }, update: {}, create: { name: 'CHAIRPERSON', description: 'Executive head', level: 90 } }),
    prisma.role.upsert({ where: { name: 'VICE_CHAIRPERSON' }, update: {}, create: { name: 'VICE_CHAIRPERSON', description: 'Deputy chair', level: 85 } }),
    prisma.role.upsert({ where: { name: 'SECRETARY' }, update: {}, create: { name: 'SECRETARY', description: 'Records and communications', level: 80 } }),
    prisma.role.upsert({ where: { name: 'TREASURER' }, update: {}, create: { name: 'TREASURER', description: 'Financial management', level: 80 } }),
    prisma.role.upsert({ where: { name: 'INVESTMENT_OFFICER' }, update: {}, create: { name: 'INVESTMENT_OFFICER', description: 'Investment management', level: 75 } }),
    prisma.role.upsert({ where: { name: 'COMPLIANCE_OFFICER' }, update: {}, create: { name: 'COMPLIANCE_OFFICER', description: 'Ethics and compliance', level: 75 } }),
    prisma.role.upsert({ where: { name: 'AUDITOR' }, update: {}, create: { name: 'AUDITOR', description: 'Financial audit', level: 70 } }),
    prisma.role.upsert({ where: { name: 'ACTIVE_MEMBER' }, update: {}, create: { name: 'ACTIVE_MEMBER', description: 'Full member', level: 40 } }),
    prisma.role.upsert({ where: { name: 'PROBATIONARY_MEMBER' }, update: {}, create: { name: 'PROBATIONARY_MEMBER', description: 'Probationary member', level: 30 } }),
    prisma.role.upsert({ where: { name: 'VIEWER' }, update: {}, create: { name: 'VIEWER', description: 'Read-only observer', level: 10 } }),
  ]);

  console.log(`✅ ${roles.length} roles created`);

  // ── Bank Accounts ──────────────────────────────────────────
  await prisma.bankAccount.createMany({
    skipDuplicates: true,
    data: [
      { accountName: 'Apex Syndicate — Main Operations', accountNumber: 'XXXX-XXXX-4521', bankName: 'Stanbic Bank Uganda', branch: 'Kampala Main', currency: 'UGX', isPrimary: true, balance: 0 },
      { accountName: 'Apex Syndicate — Investment Reserve', accountNumber: 'XXXX-XXXX-8823', bankName: 'Equity Bank Uganda', branch: 'Kampala Road', currency: 'UGX', balance: 0 },
      { accountName: 'Apex Syndicate — Emergency Fund', accountNumber: 'XXXX-XXXX-2104', bankName: 'Centenary Bank', branch: 'Nakasero', currency: 'UGX', balance: 0 },
    ],
  });
  console.log('✅ Bank accounts created');

  // ── Committees ─────────────────────────────────────────────
  await Promise.all([
    prisma.committee.upsert({
      where: { name: 'Executive Committee' },
      update: {},
      create: { name: 'Executive Committee', type: 'EXECUTIVE', description: 'Governing executive body', isActive: true },
    }),
    prisma.committee.upsert({
      where: { name: 'Investment Sub-Committee' },
      update: {},
      create: { name: 'Investment Sub-Committee', type: 'INVESTMENT', description: 'Reviews investment proposals', isActive: true },
    }),
    prisma.committee.upsert({
      where: { name: 'Audit & Finance Committee' },
      update: {},
      create: { name: 'Audit & Finance Committee', type: 'AUDIT_FINANCE', description: 'Financial oversight', isActive: true },
    }),
    prisma.committee.upsert({
      where: { name: 'Membership & Admissions' },
      update: {},
      create: { name: 'Membership & Admissions', type: 'MEMBERSHIP_ADMISSIONS', description: 'Membership applications', isActive: true },
    }),
    prisma.committee.upsert({
      where: { name: 'Disciplinary Committee' },
      update: {},
      create: { name: 'Disciplinary Committee', type: 'DISCIPLINARY', description: 'Disciplinary matters', isActive: true },
    }),
  ]);
  console.log('✅ Committees created');

  console.log('\n🎉 Seeding complete! Platform infrastructure ready.');
  console.log('\n📝 Note: No demo users seeded. Members register via the web UI.');
  console.log('📍 Register members: http://localhost:3000/members/register');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log('✅ Seeding finished successfully!');
  })
  .catch(async (e) => {
    console.error('❌ Seeding error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });

  memberData.slice(0, 6).forEach(m => console.log(`   ${m.role.padEnd(20)} → ${m.email}`));
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
