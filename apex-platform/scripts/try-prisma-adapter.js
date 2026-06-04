const fs = require('fs');

function loadEnv() {
  const content = fs.readFileSync('.env.local', 'utf8');
  const env = {};
  content.split(/\r?\n/).forEach(l => {
    const m = l.match(/^([^#=]+)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim();
  });
  return env;
}

(async () => {
  try {
    const env = loadEnv();
    if (!env.DATABASE_URL) throw new Error('DATABASE_URL not found in .env.local');
    process.env.DATABASE_URL = env.DATABASE_URL;

    console.log('Using DATABASE_URL:', process.env.DATABASE_URL.split('@')[0] + '@...');

    const { PrismaClient } = require('@prisma/client');
    const { PrismaPg } = require('@prisma/adapter-pg');

    console.log('PrismaPg type:', typeof PrismaPg);

    const adapter = new PrismaPg(process.env.DATABASE_URL);
    console.log('Adapter constructed');

    const prisma = new PrismaClient({ adapter, log: ['query'] });
    console.log('PrismaClient constructed, querying roles...');

    const roles = await prisma.role.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
    console.log('Roles:', roles);

    await prisma.$disconnect();
  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  }
})();
