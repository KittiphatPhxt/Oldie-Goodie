const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const pantsCat = await prisma.category.findUnique({ where: { slug: 'pants' } });
  const accessoriesCat = await prisma.category.findUnique({ where: { slug: 'accessories' } });

  if (pantsCat) {
    // Re-assign "Levi's" and "Dickies" to pants
    await prisma.product.updateMany({
      where: { name: { contains: 'Jeans' } },
      data: { categoryId: pantsCat.id }
    });
    await prisma.product.updateMany({
      where: { name: { contains: 'Pants' } },
      data: { categoryId: pantsCat.id }
    });
  }

  if (accessoriesCat) {
    // Create some new mock products for accessories
    await prisma.product.createMany({
      data: [
        {
          name: 'Vintage Leather Belt',
          description: 'Genuine leather belt from the 80s.',
          price: 250,
          originalPrice: 400,
          imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&q=80',
          stock: 15,
          soldCount: 42,
          categoryId: accessoriesCat.id
        },
        {
          name: 'Classic Casio Watch',
          description: 'Retro digital watch.',
          price: 890,
          imageUrl: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&q=80',
          stock: 5,
          soldCount: 110,
          categoryId: accessoriesCat.id
        },
        {
          name: 'Retro Sunglasses',
          description: 'Vintage styled sunglasses.',
          price: 150,
          originalPrice: 200,
          imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80',
          stock: 30,
          soldCount: 300,
          categoryId: accessoriesCat.id
        }
      ]
    });
  }
  
  console.log('Categories updated!');
}

main().finally(() => prisma.$disconnect());
