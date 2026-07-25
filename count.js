const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.product.count();
  console.log('Product count:', count);
  const products = await prisma.product.findMany();
  console.log('Products:', products);
}

main().finally(() => prisma.$disconnect());
