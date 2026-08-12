/**
 * Seed all 20 test members + their user login accounts
 * Run: node scripts/seed-members.js
 */
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const MEMBERS = [
  { num: 1,  fullName: 'Muzaale Paul',                   email: 'biz.muzaalepaul@gmail.com',             password: '52940470',  phone: '+256742214475', district: 'Kampala',  occupation: 'Business Executive',       employer: 'Polmz Investments Ltd',              nin: 'CM90001234567890A', tin: '1000123456', category: 'FOUNDING',      status: 'ACTIVE',       role: 'CHAIRPERSON',         address: 'Plot 14, Nakawa Industrial Area, Kampala', lc1: 'Nakawa Division, Kampala' },
  { num: 2,  fullName: 'Nakato Sarah Nalwoga',            email: 'sarah.nakato@apexsyndicate.local',      password: 'Test@2024!', phone: '+256772345678', district: 'Wakiso',   occupation: 'Financial Analyst',         employer: 'Stanbic Bank Uganda',                nin: 'CM90002345678901B', tin: '1000234567', category: 'FOUNDING',      status: 'ACTIVE',       role: 'VICE_CHAIRPERSON',    address: 'Kira Road, Bukoto, Kampala',               lc1: 'Kira Town Council' },
  { num: 3,  fullName: 'Okello David Opio',               email: 'david.okello@apexsyndicate.local',      password: 'Test@2024!', phone: '+256703456789', district: 'Kampala',  occupation: 'Advocate',                  employer: 'Okello & Associates Advocates',       nin: 'CM90003456789012C', tin: '1000345678', category: 'FOUNDING',      status: 'ACTIVE',       role: 'SECRETARY',           address: 'Plot 22, Kampala Road, Kampala',           lc1: 'Kawempe Division' },
  { num: 4,  fullName: 'Namugwanya Grace Tendo',          email: 'grace.namugwanya@apexsyndicate.local',  password: 'Test@2024!', phone: '+256784567890', district: 'Mukono',   occupation: 'Certified Public Accountant', employer: 'Deloitte Uganda',                    nin: 'CF90004567890123D', tin: '1000456789', category: 'FOUNDING',      status: 'ACTIVE',       role: 'TREASURER',           address: 'Mukono Town, Plot 5 Main Street',          lc1: 'Mukono Municipality' },
  { num: 5,  fullName: 'Ssemakula Ronald Kizito',         email: 'ronald.ssemakula@apexsyndicate.local',  password: 'Test@2024!', phone: '+256755678901', district: 'Kampala',  occupation: 'Investment Manager',        employer: 'UAP Old Mutual',                      nin: 'CM90005678901234E', tin: '1000567890', category: 'ACTIVE',        status: 'ACTIVE',       role: 'INVESTMENT_OFFICER',  address: 'Makindye, Kampala',                        lc1: 'Makindye Division' },
  { num: 6,  fullName: 'Achieng Betty Lamwaka',           email: 'betty.achieng@apexsyndicate.local',     password: 'Test@2024!', phone: '+256776789012', district: 'Gulu',     occupation: 'Compliance Manager',        employer: 'Bank of Uganda',                      nin: 'CF90006789012345F', tin: '1000678901', category: 'ACTIVE',        status: 'ACTIVE',       role: 'COMPLIANCE_OFFICER',  address: 'Plot 3, Gulu City Centre',                 lc1: 'Gulu City, Bardege Division' },
  { num: 7,  fullName: 'Muwanguzi Herbert Kato',          email: 'herbert.muwanguzi@apexsyndicate.local', password: 'Test@2024!', phone: '+256787890123', district: 'Kampala',  occupation: 'Internal Auditor',          employer: 'KPMG Uganda',                         nin: 'CM90007890123456G', tin: '1000789012', category: 'ACTIVE',        status: 'ACTIVE',       role: 'AUDITOR',             address: 'Crested Towers, Kampala',                  lc1: 'Central Division, Kampala' },
  { num: 8,  fullName: 'Namutebi Josephine Nalubega',     email: 'josephine.namutebi@apexsyndicate.local',password: 'Test@2024!', phone: '+256708901234', district: 'Wakiso',   occupation: 'Medical Doctor',            employer: 'Mulago National Referral Hospital',   nin: 'CF90008901234567H', tin: '1000890123', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Nansana, Wakiso District',                 lc1: 'Nansana Town Council' },
  { num: 9,  fullName: 'Tumwebaze Isaac Rwaheru',         email: 'isaac.tumwebaze@apexsyndicate.local',   password: 'Test@2024!', phone: '+256719012345', district: 'Mbarara',  occupation: 'Civil Engineer',            employer: 'Uganda National Roads Authority',     nin: 'CM90009012345678I', tin: '1000901234', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Mbarara City, Ntare Road',                 lc1: 'Mbarara City, Kakoba Division' },
  { num: 10, fullName: 'Kyambadde Annet Nakakande',       email: 'annet.kyambadde@apexsyndicate.local',   password: 'Test@2024!', phone: '+256750123456', district: 'Kampala',  occupation: 'Architect',                 employer: 'Symbion Uganda Ltd',                  nin: 'CF90010123456789J', tin: '1001012345', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Rubaga Road, Kampala',                     lc1: 'Rubaga Division' },
  { num: 11, fullName: 'Mugisha Patrick Byamukama',       email: 'patrick.mugisha@apexsyndicate.local',   password: 'Test@2024!', phone: '+256781234560', district: 'Kabale',   occupation: 'Agronomist',                employer: 'Ministry of Agriculture Uganda',      nin: 'CM90011234567890K', tin: '1001123456', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Kabale Town, High Street',                 lc1: 'Kabale Municipality' },
  { num: 12, fullName: 'Nalweyiso Prossy Nakimuli',       email: 'prossy.nalweyiso@apexsyndicate.local',  password: 'Test@2024!', phone: '+256702345671', district: 'Jinja',    occupation: 'Pharmacist',                employer: 'Jinja Regional Referral Hospital',    nin: 'CF90012345678901L', tin: '1001234567', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Jinja City, Main Street',                  lc1: 'Jinja City, Mpumudde Division' },
  { num: 13, fullName: 'Ssenabulya Moses Kiggundu',       email: 'moses.ssenabulya@apexsyndicate.local',  password: 'Test@2024!', phone: '+256773456782', district: 'Kampala',  occupation: 'Software Engineer',         employer: 'Andela Uganda',                       nin: 'CM90013456789012M', tin: '1001345678', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Nakawa, Kampala',                          lc1: 'Nakawa Division' },
  { num: 14, fullName: 'Nantongo Esther Naggayi',         email: 'esther.nantongo@apexsyndicate.local',   password: 'Test@2024!', phone: '+256784567893', district: 'Masaka',   occupation: 'Secondary School Teacher',  employer: "St. Henry's College Kitovu",          nin: 'CF90014567890123N', tin: '1001456789', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Masaka City, Birch Avenue',                lc1: 'Masaka City Centre' },
  { num: 15, fullName: 'Byekwaso Frank Nkurunziza',       email: 'frank.byekwaso@apexsyndicate.local',    password: 'Test@2024!', phone: '+256755678904', district: 'Wakiso',   occupation: 'Pilot',                     employer: 'Uganda Airlines',                     nin: 'CM90015678901234O', tin: '1001567890', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Entebbe Town, Lake Victoria Road',         lc1: 'Entebbe Municipality' },
  { num: 16, fullName: 'Nambooze Christine Nakazibwe',    email: 'christine.nambooze@apexsyndicate.local',password: 'Test@2024!', phone: '+256776789015', district: 'Kampala',  occupation: 'Human Resource Manager',   employer: 'MTN Uganda',                          nin: 'CF90016789012345P', tin: '1001678901', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Makindye, Kampala',                        lc1: 'Makindye Division' },
  { num: 17, fullName: 'Wamala Joseph Kizito',            email: 'joseph.wamala@apexsyndicate.local',     password: 'Test@2024!', phone: '+256787890126', district: 'Mukono',   occupation: 'Real Estate Developer',     employer: 'Wamala Properties Ltd',               nin: 'CM90017890123456Q', tin: '1001789012', category: 'ACTIVE',        status: 'ACTIVE',       role: 'ACTIVE_MEMBER',       address: 'Seeta, Mukono District',                   lc1: 'Seeta-Namuganga Town Council' },
  { num: 18, fullName: 'Nabirye Immaculate Nandawula',    email: 'immaculate.nabirye@apexsyndicate.local',password: 'Test@2024!', phone: '+256708901237', district: 'Mbale',    occupation: 'Nurse',                     employer: 'Mbale Regional Referral Hospital',    nin: 'CF90018901234567R', tin: null,         category: 'PROBATIONARY',  status: 'PROBATIONARY', role: 'PROBATIONARY_MEMBER', address: 'Mbale City, Republic Street',              lc1: 'Mbale City, Industrial Division' },
  { num: 19, fullName: 'Olweny Brian Ojok',               email: 'brian.olweny@apexsyndicate.local',      password: 'Test@2024!', phone: '+256719012348', district: 'Lira',     occupation: 'Secondary Teacher',         employer: 'Lira University',                     nin: 'CM90019012345678S', tin: null,         category: 'PROBATIONARY',  status: 'PROBATIONARY', role: 'PROBATIONARY_MEMBER', address: 'Lira City, Obote Avenue',                  lc1: 'Lira City, Ojwina Division' },
  { num: 20, fullName: 'Apio Florence Lamaro',            email: 'florence.apio@apexsyndicate.local',     password: 'Test@2024!', phone: '+256750123459', district: 'Arua',     occupation: 'Journalist',                employer: 'New Vision Uganda',                   nin: 'CF90020123456789T', tin: null,         category: 'HONORARY',      status: 'ACTIVE',       role: 'VIEWER',              address: 'Arua City, Avenue Road',                   lc1: 'Arua City, Anyafio Division' },
];

function pad(n) { return String(n).padStart(4, '0'); }
function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

async function main() {
  console.log('🌱 Seeding 20 test members + user accounts...\n');

  // Get roles map
  const roles = await prisma.role.findMany();
  const roleMap = {};
  roles.forEach(r => { roleMap[r.name] = r.id; });

  let created = 0;
  let skipped = 0;

  for (const m of MEMBERS) {
    const memberNumber = `AIS-${pad(m.num)}`;

    // 1. Upsert member
    const existingMember = await prisma.member.findFirst({ where: { memberNumber } });
    let memberId;

    if (existingMember) {
      memberId = existingMember.id;
      console.log(`  ⏭  Member ${memberNumber} (${m.fullName}) already exists`);
      skipped++;
    } else {
      const probEnd = new Date();
      probEnd.setMonth(probEnd.getMonth() + 3);

      const member = await prisma.member.create({
        data: {
          id: uuid(),
          memberNumber,
          fullName: m.fullName,
          email: m.email,
          phone: m.phone,
          whatsapp: m.phone,
          nin: m.nin,
          tin: m.tin,
          nationality: 'Ugandan',
          occupation: m.occupation,
          employer: m.employer,
          address: m.address,
          district: m.district,
          memberCategory: m.category,
          status: m.status,
          goodStanding: m.status === 'ACTIVE',
          votingRightsActive: m.status === 'ACTIVE',
          canHoldOffice: ['FOUNDING', 'ACTIVE'].includes(m.category) && m.status === 'ACTIVE',
          probationEndDate: m.status === 'PROBATIONARY' ? probEnd : null,
          joinDate: new Date('2026-01-15'),
          notes: null,
        },
      });
      memberId = member.id;
      console.log(`  ✅ Member ${memberNumber} — ${m.fullName}`);
      created++;
    }

    // 2. Upsert user login
    const roleId = roleMap[m.role];
    if (!roleId) {
      console.log(`  ⚠  Role ${m.role} not found — skipping user for ${m.fullName}`);
      continue;
    }

    const existingUser = await prisma.user.findUnique({ where: { email: m.email } });
    if (existingUser) {
      // Update password hash to ensure it's correct
      const hash = await bcrypt.hash(m.password, 12);
      await prisma.user.update({
        where: { email: m.email },
        data: { passwordHash: hash, roleId, memberId, isActive: true, isVerified: true },
      });
      console.log(`  🔑 User for ${m.fullName} — password reset`);
    } else {
      const hash = await bcrypt.hash(m.password, 12);
      await prisma.user.create({
        data: {
          id: uuid(),
          email: m.email,
          fullName: m.fullName,
          passwordHash: hash,
          roleId,
          memberId,
          isActive: true,
          isVerified: true,
        },
      });
      console.log(`  👤 User login created for ${m.fullName} (${m.email})`);
    }
  }

  console.log(`\n✅ Done! ${created} new members, ${skipped} already existed.`);
  console.log('\n📋 LOGIN CREDENTIALS SUMMARY:');
  console.log('─'.repeat(65));
  console.log(`${'Email'.padEnd(45)} Password`);
  console.log('─'.repeat(65));
  for (const m of MEMBERS) {
    console.log(`${m.email.padEnd(45)} ${m.password}`);
  }
  console.log('─'.repeat(65));
  console.log('\nAdmin: admin@apexsyndicate.local / Apex@Admin2024!');
  await prisma.$disconnect();
}

main().catch(async e => {
  console.error('❌ Error:', e.message);
  await prisma.$disconnect();
  process.exit(1);
});
