/**
 * Apex Investment Syndicate Platform — Seed
 * Seeds ONLY infrastructure data:
 *   - Roles + permissions
 *   - Committees
 *   - Bank accounts
 *   - One SUPER_ADMIN user so admin can log in on first run
 *
 * ALL member/investor data must be created by admin through the web UI.
 * Run: npm run db:seed
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Apex Investment Syndicate Platform...');

  // ── Roles ────────────────────────────────────────────────────
  const roles = await Promise.all([
    prisma.role.upsert({ where: { name: 'SUPER_ADMIN' },         update: {}, create: { name: 'SUPER_ADMIN',         description: 'Full system access',          level: 100 } }),
    prisma.role.upsert({ where: { name: 'CHAIRPERSON' },         update: {}, create: { name: 'CHAIRPERSON',         description: 'Executive head',              level: 90  } }),
    prisma.role.upsert({ where: { name: 'VICE_CHAIRPERSON' },    update: {}, create: { name: 'VICE_CHAIRPERSON',    description: 'Deputy chair',                level: 85  } }),
    prisma.role.upsert({ where: { name: 'SECRETARY' },           update: {}, create: { name: 'SECRETARY',           description: 'Records and communications',  level: 80  } }),
    prisma.role.upsert({ where: { name: 'TREASURER' },           update: {}, create: { name: 'TREASURER',           description: 'Financial management',        level: 80  } }),
    prisma.role.upsert({ where: { name: 'INVESTMENT_OFFICER' },  update: {}, create: { name: 'INVESTMENT_OFFICER',  description: 'Investment management',       level: 75  } }),
    prisma.role.upsert({ where: { name: 'COMPLIANCE_OFFICER' },  update: {}, create: { name: 'COMPLIANCE_OFFICER',  description: 'Ethics and compliance',       level: 75  } }),
    prisma.role.upsert({ where: { name: 'AUDITOR' },             update: {}, create: { name: 'AUDITOR',             description: 'Financial audit',             level: 70  } }),
    prisma.role.upsert({ where: { name: 'ACTIVE_MEMBER' },       update: {}, create: { name: 'ACTIVE_MEMBER',       description: 'Full member with voting rights', level: 40 } }),
    prisma.role.upsert({ where: { name: 'PROBATIONARY_MEMBER' }, update: {}, create: { name: 'PROBATIONARY_MEMBER', description: 'Probationary member',         level: 30  } }),
    prisma.role.upsert({ where: { name: 'VIEWER' },              update: {}, create: { name: 'VIEWER',              description: 'Read-only observer',          level: 10  } }),
  ]);
  console.log(`✅ ${roles.length} roles seeded`);

  // ── Bank Accounts ────────────────────────────────────────────
  const bankData = [
    { accountName: 'Apex Syndicate — Main Operations',    accountNumber: 'XXXX-XXXX-4521', bankName: 'Stanbic Bank Uganda',  branch: 'Kampala Main', currency: 'UGX', isPrimary: true,  balance: 0 },
    { accountName: 'Apex Syndicate — Investment Reserve', accountNumber: 'XXXX-XXXX-8823', bankName: 'Equity Bank Uganda',   branch: 'Kampala Road', currency: 'UGX', isPrimary: false, balance: 0 },
    { accountName: 'Apex Syndicate — Emergency Fund',     accountNumber: 'XXXX-XXXX-2104', bankName: 'Centenary Bank',       branch: 'Nakasero',     currency: 'UGX', isPrimary: false, balance: 0 },
  ];
  for (const b of bankData) {
    const exists = await prisma.bankAccount.findFirst({ where: { accountNumber: b.accountNumber } });
    if (!exists) await prisma.bankAccount.create({ data: b });
  }
  console.log('✅ Bank accounts seeded');

  // ── Committees ───────────────────────────────────────────────
  await prisma.committee.createMany({
    skipDuplicates: true,
    data: [
      { name: 'Executive Committee',       type: 'EXECUTIVE',             description: 'Governing executive body',        isActive: true },
      { name: 'Investment Sub-Committee',  type: 'INVESTMENT',            description: 'Reviews investment proposals',    isActive: true },
      { name: 'Audit & Finance Committee', type: 'AUDIT_FINANCE',         description: 'Financial oversight and audit',  isActive: true },
      { name: 'Membership & Admissions',   type: 'MEMBERSHIP_ADMISSIONS', description: 'Membership applications review', isActive: true },
      { name: 'Disciplinary Committee',    type: 'DISCIPLINARY',          description: 'Disciplinary matters',           isActive: true },
    ],
  });
  console.log('✅ Committees seeded');

  // ── SUPER_ADMIN user (first-run admin account) ───────────────
  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  if (!superAdminRole) throw new Error('SUPER_ADMIN role not found after seeding');

  const adminEmail    = 'admin@apexsyndicate.local';
  const adminPassword = 'Apex@Admin2024!';
  const passwordHash  = await bcrypt.hash(adminPassword, 12);

  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        email:        adminEmail,
        fullName:     'System Administrator',
        passwordHash: passwordHash,
        roleId:       superAdminRole.id,
        isActive:     true,
        isVerified:   true,
      },
    });
    console.log('\n✅ SUPER_ADMIN user created');
    console.log('   Email:    admin@apexsyndicate.local');
    console.log('   Password: Apex@Admin2024!');
    console.log('   ⚠️  Change this password immediately after first login!\n');
  } else {
    console.log('✅ SUPER_ADMIN user already exists — skipped');
  }

  console.log('\n🎉 Seeding complete! Platform ready.');
  console.log('📍 Start the app:  npm run dev');
  console.log('📍 Login at:       http://localhost:3000/auth/login');
  console.log('📍 All members must be registered through the admin UI — no fake data seeded.');
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async e => {
    console.error('❌ Seed error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
