const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Check Categories
  const categoryNames = ['T-Shirts', 'Outerwear', 'Pants', 'Accessories'];
  const categories = [];
  for (const name of categoryNames) {
    const slug = name.toLowerCase().replace(' ', '-');
    const category = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name, slug }
    });
    categories.push(category);
  }
  const tShirtCatId = categories.find(c => c.name === 'T-Shirts').id;
  const outerwearCatId = categories.find(c => c.name === 'Outerwear').id;

  // 2. Check if we already have products
  const productCount = await prisma.product.count();
  
  if (productCount === 0) {
    console.log('Seeding mock products...');
    const MOCK_PRODUCTS = [
      { name: 'Vintage 90s Nike Windbreaker', description: 'Original 90s Nike windbreaker in great condition.', price: 450, originalPrice: 600, imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', soldCount: 120, discountBadge: '-25%', isAd: true, categoryId: outerwearCatId },
      { name: 'Levi\'s 501 Original Fit Jeans', description: 'Classic Levi\'s denim pants.', price: 890, originalPrice: 1200, imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80', soldCount: 340, categoryId: tShirtCatId },
      { name: 'Carhartt Detroit Jacket', description: 'Durable Carhartt jacket for any weather.', price: 650, imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', soldCount: 89, isAd: false, categoryId: outerwearCatId },
      { name: 'Vintage Harley Davidson Tee', description: 'Rare graphic tee from Harley Davidson.', price: 1500, originalPrice: 2000, imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', soldCount: 45, discountBadge: '-25%', categoryId: tShirtCatId },
      { name: 'Dickies Original 874 Work Pants', description: 'Comfortable work pants.', price: 200, imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', soldCount: 1200, categoryId: tShirtCatId },
      { name: 'Polo Ralph Lauren Button-Up', description: 'Classic button up shirt.', price: 790, originalPrice: 990, imageUrl: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&q=80', soldCount: 12, categoryId: outerwearCatId },
      { name: 'Vintage 90s Nike Windbreaker Blue', description: 'Classic windbreaker in blue.', price: 590, imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80', soldCount: 430, categoryId: outerwearCatId },
      { name: 'Vintage 80s Band Tee', description: 'Cool band tee from the 80s.', price: 290, imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', soldCount: 560, discountBadge: '-10%', categoryId: tShirtCatId },
      { name: 'Retro Adidas Track Jacket', description: 'Adidas jacket with classic stripes.', price: 1100, originalPrice: 1500, imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', soldCount: 88, categoryId: outerwearCatId },
      { name: 'Vintage Graphic Tee', description: 'Streetwear graphic tee.', price: 350, imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80', soldCount: 210, categoryId: tShirtCatId },
      { name: 'Tommy Hilfiger Pullover', description: 'Warm Tommy Hilfiger pullover.', price: 690, originalPrice: 890, imageUrl: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=800&q=80', soldCount: 150, discountBadge: '-20%', isAd: true, categoryId: outerwearCatId },
      { name: 'Basic Plain White Tee', description: 'A must-have basic white tee.', price: 390, imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80', soldCount: 300, categoryId: tShirtCatId }
    ];

    for (const p of MOCK_PRODUCTS) {
      await prisma.product.create({
        data: {
          name: p.name,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice || null,
          imageUrl: p.imageUrl,
          soldCount: p.soldCount,
          discountBadge: p.discountBadge || null,
          isAd: p.isAd || false,
          stock: 10, // default stock
          categoryId: p.categoryId
        }
      });
    }
    console.log('Seeded 12 products.');
  } else {
    console.log('Products already exist, skipping seed.');
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
