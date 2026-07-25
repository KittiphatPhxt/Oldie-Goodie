const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.product.updateMany({
    data: { soldCount: 0 }
  });
  console.log('Reset soldCount to 0 for all products');
}

main().finally(() => prisma.$disconnect());
