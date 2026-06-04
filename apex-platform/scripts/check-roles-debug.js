const fs = require('fs');
const path = require('path');
const envFile = path.resolve(__dirname, '../.env.local');
console.log('envFile', envFile, 'exists?', fs.existsSync(envFile));
const content = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
console.log('content length', content.length);
const env = {};
content.split(/\r?\n/).forEach((line, index) => {
  const m = line.match(/^([^#=]+)=(.*)$/);
  if (m) {
    env[m[1].trim()] = m[2].trim();
    console.log('parsed', index, m[1].trim());
  }
});
console.log('DATABASE_URL', env.DATABASE_URL ? 'FOUND' : 'MISSING');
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
    console.log('roles', JSON.stringify(roles));
  } catch (error) {
    console.error('ERROR', error);
  } finally {
    await prisma.$disconnect();
  }
})();