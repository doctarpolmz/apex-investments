const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function resetAdmin() {
  const hash = await bcrypt.hash('Apex@Admin2024!', 12);
  console.log('Generated hash:', hash);

  const updated = await prisma.user.update({
    where: { email: 'admin@apexsyndicate.local' },
    data: { passwordHash: hash },
  });

  console.log('Password reset successfully for:', updated.email);
  await prisma.$disconnect();
}

resetAdmin().catch(async (e) => {
  console.error('Error:', e);
  await prisma.$disconnect();
  process.exit(1);
});
