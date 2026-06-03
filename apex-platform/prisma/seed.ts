// Apex Investment Syndicate Platform — Prisma Seed
// Run: npm run db:seed

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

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

  const roleMap = Object.fromEntries(roles.map(r => [r.name, r.id]));
  console.log(`✅ ${roles.length} roles created`);

  // ── Members ────────────────────────────────────────────────
  const memberData = [
    { number: 'AIS-0001', name: 'David Kamya', email: 'dkamya@apex.ug', phone: '+256700000001', role: 'CHAIRPERSON', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 52, nin: 'CM9XXXXXXXXXXX001' },
    { number: 'AIS-0002', name: 'Sarah Nakato', email: 'snakato@apex.ug', phone: '+256700000002', role: 'TREASURER', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 45, nin: 'CM9XXXXXXXXXXX002' },
    { number: 'AIS-0003', name: 'Robert Ssemakula', email: 'rssemakula@apex.ug', phone: '+256700000003', role: 'SECRETARY', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 48, nin: 'CM9XXXXXXXXXXX003' },
    { number: 'AIS-0004', name: 'Grace Achieng', email: 'gachieng@apex.ug', phone: '+256700000004', role: 'ACTIVE_MEMBER', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 38, nin: 'CM9XXXXXXXXXXX004' },
    { number: 'AIS-0005', name: 'Michael Okello', email: 'mokello@apex.ug', phone: '+256700000005', role: 'INVESTMENT_OFFICER', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 35, nin: 'CM9XXXXXXXXXXX005' },
    { number: 'AIS-0006', name: 'Patience Kyomugisha', email: 'pkyomugisha@apex.ug', phone: '+256700000006', role: 'COMPLIANCE_OFFICER', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 30, nin: 'CM9XXXXXXXXXXX006' },
    { number: 'AIS-0007', name: 'James Lutaaya', email: 'jlutaaya@apex.ug', phone: '+256700000007', role: 'ACTIVE_MEMBER', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 28, nin: 'CM9XXXXXXXXXXX007' },
    { number: 'AIS-0008', name: 'Florence Atim', email: 'fatim@apex.ug', phone: '+256700000008', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 22, nin: 'CM9XXXXXXXXXXX008' },
    { number: 'AIS-0009', name: 'Hassan Kirya', email: 'hkirya@apex.ug', phone: '+256700000009', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 18, nin: 'CM9XXXXXXXXXXX009' },
    { number: 'AIS-0010', name: 'Betty Namukasa', email: 'bnamukasa@apex.ug', phone: '+256700000010', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: false, canVote: true, canOffice: false, units: 15, nin: 'CM9XXXXXXXXXXX010' },
    { number: 'AIS-0011', name: 'Samuel Rwabwogo', email: 'srwabwogo@apex.ug', phone: '+256700000011', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 12, nin: 'CM9XXXXXXXXXXX011' },
    { number: 'AIS-0012', name: 'Martha Auma', email: 'mauma@apex.ug', phone: '+256700000012', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: true, canVote: true, canOffice: false, units: 9, nin: 'CM9XXXXXXXXXXX012' },
    { number: 'AIS-0013', name: 'Peter Ssali', email: 'pssali@apex.ug', phone: '+256700000013', role: 'ACTIVE_MEMBER', category: 'ACTIVE', status: 'ACTIVE', good: false, canVote: true, canOffice: false, units: 7, nin: 'CM9XXXXXXXXXXX013' },
    { number: 'AIS-0014', name: 'Diana Nakanwagi', email: 'dnakanwagi@apex.ug', phone: '+256700000014', role: 'PROBATIONARY_MEMBER', category: 'ACTIVE', status: 'PROBATIONARY', good: false, canVote: false, canOffice: false, units: 5, nin: 'CM9XXXXXXXXXXX014' },
    { number: 'AIS-0015', name: 'Joseph Muwanga', email: 'jmuwanga@apex.ug', phone: '+256700000015', role: 'PROBATIONARY_MEMBER', category: 'ACTIVE', status: 'PROBATIONARY', good: false, canVote: false, canOffice: false, units: 1, nin: 'CM9XXXXXXXXXXX015' },
    { number: 'AIS-0016', name: 'Rose Atuhaire', email: 'ratuhaire@apex.ug', phone: '+256700000016', role: 'AUDITOR', category: 'ACTIVE', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 20, nin: 'CM9XXXXXXXXXXX016' },
    { number: 'AIS-0017', name: 'Victor Kabugo', email: 'vkabugo@apex.ug', phone: '+256700000017', role: 'VICE_CHAIRPERSON', category: 'FOUNDING', status: 'ACTIVE', good: true, canVote: true, canOffice: true, units: 25, nin: 'CM9XXXXXXXXXXX017' },
  ];

  const passwordHash = await bcrypt.hash('demo1234', 12);
  const members: Record<string, string> = {};

  for (const m of memberData) {
    const member = await prisma.member.upsert({
      where: { email: m.email },
      update: {},
      create: {
        memberNumber: m.number,
        fullName: m.name,
        email: m.email,
        phone: m.phone,
        whatsapp: m.phone,
        nin: m.nin,
        memberCategory: m.category as 'FOUNDING' | 'ACTIVE',
        status: m.status as 'ACTIVE' | 'PROBATIONARY',
        joinDate: new Date('2026-01-15'),
        goodStanding: m.good,
        votingRightsActive: m.canVote,
        canHoldOffice: m.canOffice,
        occupation: 'Professional',
        district: 'Kampala',
        nationality: 'Ugandan',
      },
    });
    members[m.number] = member.id;

    // Create user account
    await prisma.user.upsert({
      where: { email: m.email },
      update: {},
      create: {
        email: m.email,
        passwordHash,
        fullName: m.name,
        roleId: roleMap[m.role],
        memberId: member.id,
        isActive: true,
        isVerified: true,
        mfaEnabled: false,
      },
    });

    // Create unit holding
    if (m.units > 0) {
      await prisma.unitHolding.upsert({
        where: { memberId: member.id },
        update: { units: m.units },
        create: { memberId: member.id, units: m.units },
      });
    }
  }
  console.log(`✅ ${memberData.length} members and users created`);

  // ── Bank Accounts ──────────────────────────────────────────
  await prisma.bankAccount.createMany({
    skipDuplicates: true,
    data: [
      { accountName: 'Apex Syndicate — Main Operations', accountNumber: 'XXXX-XXXX-4521', bankName: 'Stanbic Bank Uganda', branch: 'Kampala Main', currency: 'UGX', isPrimary: true, balance: 14500000 },
      { accountName: 'Apex Syndicate — Investment Reserve', accountNumber: 'XXXX-XXXX-8823', bankName: 'Equity Bank Uganda', branch: 'Kampala Road', currency: 'UGX', balance: 7500000 },
      { accountName: 'Apex Syndicate — Emergency Fund', accountNumber: 'XXXX-XXXX-2104', bankName: 'Centenary Bank', branch: 'Nakasero', currency: 'UGX', balance: 500000 },
    ],
  });
  console.log('✅ Bank accounts created');

  // ── NAV Records ────────────────────────────────────────────
  const navData = [
    { quarter: '2025-Q2', date: new Date('2025-06-30'), bank: 5000000, bonds: 3000000, nav: 8000000, units: 80, value: 100000 },
    { quarter: '2025-Q3', date: new Date('2025-09-30'), bank: 9000000, bonds: 5500000, nav: 14500000, units: 145, value: 100000 },
    { quarter: '2025-Q4', date: new Date('2025-12-31'), bank: 14000000, bonds: 8000000, nav: 22000000, units: 220, value: 100000 },
    { quarter: '2026-Q1', date: new Date('2026-03-31'), bank: 22000000, bonds: 15000000, nav: 36500000, units: 365, value: 100000 },
  ];

  for (const nav of navData) {
    await prisma.navRecord.create({
      data: {
        recordDate: nav.date,
        quarter: nav.quarter,
        totalBankBalance: nav.bank,
        sovereignBondValue: nav.bonds,
        propertyValue: 0,
        otherAssetValue: 0,
        totalLiabilities: 0,
        totalNav: nav.nav,
        totalUnitsIssued: nav.units,
        unitValue: nav.value,
        calculatedBy: 'Treasurer',
      },
    });
  }
  console.log('✅ NAV records created');

  // ── Committees ─────────────────────────────────────────────
  const committees = await Promise.all([
    prisma.committee.create({ data: { name: 'Executive Committee', type: 'EXECUTIVE', description: 'Governing executive body', isActive: true } }),
    prisma.committee.create({ data: { name: 'Investment Sub-Committee', type: 'INVESTMENT', description: 'Reviews investment proposals', isActive: true } }),
    prisma.committee.create({ data: { name: 'Audit & Finance Committee', type: 'AUDIT_FINANCE', description: 'Financial oversight', isActive: true } }),
    prisma.committee.create({ data: { name: 'Membership & Admissions', type: 'MEMBERSHIP_ADMISSIONS', description: 'Membership applications', isActive: true } }),
    prisma.committee.create({ data: { name: 'Disciplinary Committee', type: 'DISCIPLINARY', description: 'Disciplinary matters', isActive: true } }),
  ]);
  console.log('✅ Committees created');

  // ── Meetings ───────────────────────────────────────────────
  const meeting = await prisma.meeting.create({
    data: {
      title: 'May 2026 Monthly General Meeting',
      type: 'MONTHLY_GENERAL',
      status: 'SCHEDULED',
      scheduledDate: new Date('2026-05-31T10:00:00Z'),
      venue: 'Kampala Serena Hotel, Conference Room A',
      virtualLink: 'https://meet.google.com/abc-defg-hij',
      isHybrid: true,
    },
  });

  // Agenda items
  const agendaItems = [
    'Opening and Welcome', 'Confirmation of Quorum and Apologies',
    "Confirmation of Previous Minutes", 'Matters Arising',
    "Treasurer's Financial Report — April 2026", 'Investment Sub-Committee Report',
    'Investment Proposal AIS-INV-005', 'Contribution Compliance Update',
    '2026 Election Announcement', 'Any Other Business', 'Closure',
  ];
  for (let i = 0; i < agendaItems.length; i++) {
    await prisma.agendaItem.create({
      data: { meetingId: meeting.id, order: i + 1, title: agendaItems[i], presenter: i === 4 ? 'Treasurer' : i === 0 ? 'Chairperson' : 'All', duration: 10 },
    });
  }
  console.log('✅ Meeting and agenda created');

  // ── Elections ──────────────────────────────────────────────
  const election = await prisma.election.create({
    data: {
      title: '2026 Executive Committee Election',
      type: 'EXECUTIVE_ELECTION',
      status: 'VOTING_OPEN',
      description: 'Annual elections for Chairperson, Vice Chairperson, Secretary, and Treasurer.',
      votingStart: new Date('2026-05-25T08:00:00Z'),
      votingEnd: new Date('2026-05-28T17:00:00Z'),
      votingMethod: 'SECRET_BALLOT',
      quorumRequired: 60,
      isAnonymous: true,
      allowProxy: false,
      electoralOfficer: 'Rose Atuhaire',
      totalVotesCast: 14,
      quorumMet: true,
    },
  });

  const positions = await Promise.all(['Chairperson', 'Vice Chairperson', 'Secretary', 'Treasurer'].map(title =>
    prisma.electionPosition.create({ data: { electionId: election.id, title, maxWinners: 1 } })
  ));
  console.log('✅ Election and positions created');

  // ── Investment Proposals ───────────────────────────────────
  const proposer = await prisma.member.findUnique({ where: { email: 'rssemakula@apex.ug' } });
  if (proposer) {
    await prisma.investmentProposal.create({
      data: {
        proposalNumber: 'AIS-INV-003',
        title: 'Kyebando Residential Complex',
        category: 'REAL_ESTATE_URBAN',
        proposedBy: proposer.id,
        targetAsset: '50×100ft plot on Kyebando Road',
        location: 'Kyebando, Kampala',
        description: 'Acquisition of a commercial plot in Kyebando with planning permission for a 4-unit residential complex.',
        capitalRequired: 12000000,
        acquisitionCosts: 800000,
        projectedROI: 18,
        payoutFrequency: 'Quarterly',
        fundingSource: 'Syndicate Pooled Funds',
        primaryRisk: 'Construction delays and cost overruns.',
        mitigationStrategy: 'Fixed-price contract with reputable contractor.',
        status: 'UNDER_DUE_DILIGENCE',
      },
    });
  }

  // ── Investments ────────────────────────────────────────────
  const investmentsData = [
    { name: 'Uganda Treasury Bonds (2-Year)', cat: 'TREASURY_BOND', cost: 15000000, value: 15750000, date: new Date('2026-01-15'), nav: 43.1 },
    { name: 'Centenary Bank Fixed Deposit', cat: 'FIXED_DEPOSIT', cost: 8000000, value: 8320000, date: new Date('2026-02-01'), nav: 22.8 },
    { name: 'Namugongo Commercial Plot', cat: 'REAL_ESTATE_URBAN', cost: 7500000, value: 8100000, date: new Date('2026-03-20'), nav: 22.2 },
    { name: 'Mubende Poultry Farm', cat: 'AGRIBUSINESS', cost: 4000000, value: 4120000, date: new Date('2026-04-01'), nav: 11.3 },
    { name: 'Uganda Treasury Bills (91-day)', cat: 'TREASURY_BILL', cost: 2000000, value: 2060000, date: new Date('2026-04-15'), nav: 5.6 },
  ];

  for (const inv of investmentsData) {
    await prisma.investment.create({
      data: {
        name: inv.name, category: inv.cat as 'TREASURY_BOND' | 'FIXED_DEPOSIT' | 'REAL_ESTATE_URBAN' | 'AGRIBUSINESS' | 'TREASURY_BILL',
        acquisitionDate: inv.date, acquisitionCost: inv.cost,
        currentValue: inv.value, lastValuationDate: new Date('2026-05-01'),
        status: 'ACTIVE', navAllocation: inv.nav, actualROI: ((inv.value - inv.cost) / inv.cost) * 100,
      },
    });
  }
  console.log('✅ Investments created');

  // ── Contributions ──────────────────────────────────────────
  const periods = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];
  let contribCount = 0;

  for (const [idx, mData] of memberData.entries()) {
    const memberId = members[mData.number];
    if (!memberId) continue;

    // Registration fee
    await prisma.contribution.create({
      data: {
        memberId, type: 'REGISTRATION_FEE', amount: 200000, currency: 'UGX',
        paymentDate: new Date('2026-01-20'), dueDate: new Date('2026-01-20'),
        status: 'CONFIRMED', paymentMethod: 'Bank Transfer',
        reference: `REG-${mData.number}`, unitsAllocated: 2, unitValueAtTime: 100000,
      },
    });
    contribCount++;

    // Monthly contributions
    for (const period of periods) {
      const paid = idx < 14 && !(idx === 9 && period === '2026-05'); // Betty missed May
      if (paid) {
        await prisma.contribution.create({
          data: {
            memberId, type: 'MONTHLY', amount: 100000, currency: 'UGX',
            period, paymentDate: new Date(`${period}-05`),
            dueDate: new Date(`${period}-28`),
            status: 'CONFIRMED', paymentMethod: idx % 2 === 0 ? 'Bank Transfer' : 'Mobile Money (MTN)',
            reference: `${period}-${mData.number}`, unitsAllocated: 1, unitValueAtTime: 100000,
          },
        });
        contribCount++;
      }
    }
  }
  console.log(`✅ ${contribCount} contributions created`);

  // ── Penalties ──────────────────────────────────────────────
  await prisma.penalty.createMany({
    data: [
      { memberId: members['AIS-0004'], type: 'LATE_PAYMENT', amount: 10000, currency: 'UGX', reason: 'Late payment May 2026', period: '2026-05', status: 'OUTSTANDING', dueDate: new Date('2026-06-05') },
      { memberId: members['AIS-0005'], type: 'MISSED_MEETING', amount: 20000, currency: 'UGX', reason: 'Missed April 2026 meeting', period: '2026-04', status: 'OUTSTANDING', dueDate: new Date('2026-05-26') },
      { memberId: members['AIS-0010'], type: 'LATE_PAYMENT', amount: 10000, currency: 'UGX', reason: 'Late payment May 2026', period: '2026-05', status: 'OUTSTANDING', dueDate: new Date('2026-06-05') },
    ],
  });
  console.log('✅ Penalties created');

  // ── Dividend ───────────────────────────────────────────────
  const dividend = await prisma.dividend.create({
    data: {
      financialYear: 2025, declaredDate: new Date('2026-04-30'),
      totalNetProfit: 3200000, reinvestAmount: 960000,
      distributedAmount: 2240000, perUnitAmount: 6136.99,
      status: 'DISTRIBUTED',
    },
  });

  for (const mData of memberData.slice(0, 10)) {
    const memberId = members[mData.number];
    if (!memberId || mData.units === 0) continue;
    await prisma.dividendPayment.create({
      data: {
        dividendId: dividend.id, memberId,
        units: mData.units, amount: Math.round(mData.units * 6137),
        status: 'PAID', paidAt: new Date('2026-05-15'),
      },
    });
  }
  console.log('✅ Dividend and payments created');

  // ── Conflict declarations ──────────────────────────────────
  await prisma.conflictDeclaration.create({
    data: {
      memberId: members['AIS-0003'],
      matter: 'Investment Proposal — Mubende Poultry Farm',
      description: 'My brother-in-law owns a 25% stake in the target company.',
      relationship: 'Brother-in-law is a director of Mubende Poultry Farm Ltd.',
      status: 'RESOLVED',
      resolution: 'Member recused from vote; declaration noted in minutes.',
    },
  });
  console.log('✅ Conflict declarations created');

  // ── Documents ──────────────────────────────────────────────
  await prisma.document.createMany({
    data: [
      { name: 'Apex Investment Syndicate Constitution v1.0', type: 'CONSTITUTION', category: 'Governance', fileUrl: '/documents/constitution.pdf', tags: ['constitution', 'founding'], status: 'ACTIVE', version: 1 },
      { name: 'Investment Policy Statement 2026', type: 'POLICY', category: 'Governance', fileUrl: '/documents/ips-2026.pdf', tags: ['policy', 'investment'], status: 'ACTIVE', version: 1 },
      { name: 'April 2026 Meeting Minutes', type: 'MINUTES', category: 'Meetings', fileUrl: '/documents/minutes-apr26.pdf', tags: ['minutes', 'april-2026'], status: 'ACTIVE', version: 1 },
      { name: 'Q1 2026 Financial Statements', type: 'FINANCIAL_STATEMENT', category: 'Finance', fileUrl: '/documents/q1-2026-fin.xlsx', tags: ['financial', 'Q1-2026'], status: 'ACTIVE', version: 2 },
      { name: 'Namugongo Plot Title Deed', type: 'LEGAL', category: 'Investments', fileUrl: '/documents/title-deed-namugongo.pdf', tags: ['property', 'title'], status: 'ACTIVE', version: 1 },
    ],
  });
  console.log('✅ Documents seeded');

  console.log('\n🎉 Seeding complete! Platform ready for use.');
  console.log('\n📋 Demo login credentials (all use password: demo1234):');
  memberData.slice(0, 6).forEach(m => console.log(`   ${m.role.padEnd(20)} → ${m.email}`));
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
