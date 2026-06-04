const fs = require('fs');
const path = require('path');
const envFile = path.resolve(__dirname, '../.env.local');
const content = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const env = {};
content.split('\n').forEach(line => {
  const m = line.match(/^([^#=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim();
});
if (!env.DATABASE_URL) {
  console.error('NO DATABASE_URL');
  process.exit(1);
}
process.env.DATABASE_URL = env.DATABASE_URL;
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
(async () => {
  try {
    const roles = await prisma.role.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
    console.log('roles:', roles);
  } catch (error) {
    console.error('ERROR:', error);
  } finally {
    await prisma.$disconnect();
  }
})();