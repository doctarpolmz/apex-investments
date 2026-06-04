import { prisma } from '../src/lib/prisma';

async function main() {
  const roles = await prisma.role.findMany({ select: { name: true }, orderBy: { name: 'asc' } });
  console.log('roles', roles);
}

main()
  .catch((error) => {
    console.error('ERROR', error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
