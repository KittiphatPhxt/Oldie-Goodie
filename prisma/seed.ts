const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Resetting and seeding new category structure...');

  // Delete existing cart items and products to avoid foreign key errors during re-seed
  await prisma.cartItem.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  // 1. Create the 4 requested categories
  const categoriesData = [
    { name: 'เสื้อยืด (T-Shirts)', slug: 't-shirts' },
    { name: 'เสื้อกันหนาว (Sweaters)', slug: 'sweaters' },
    { name: 'เสื้อแจ็คเก็ต (Jackets)', slug: 'jackets' },
    { name: 'เสื้อวินเทจ (Vintage)', slug: 'vintage' }
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({
      data: cat
    });
    categoryMap[cat.slug] = created.id;
  }

  // 2. Add products for each category
  const MOCK_PRODUCTS = [
    // --- เสื้อยืด (T-Shirts) ---
    {
      name: 'Basic Plain White Heavyweight Tee',
      description: 'เสื้อยืดคอตตอนแท้ 100% ทรงสวย ใส่สบาย แมตช์ง่ายกับทุกชุด',
      price: 290,
      originalPrice: 390,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
      soldCount: 350,
      discountBadge: '-25%',
      isAd: false,
      stock: 50,
      categoryId: categoryMap['t-shirts']
    },
    {
      name: 'Minimal Oversized Black Tee',
      description: 'เสื้อยืดโอเวอร์ไซส์สไตล์มินิมอล ผ้าหนานุ่ม ไม่ย้วยง่าย',
      price: 350,
      originalPrice: 450,
      imageUrl: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
      soldCount: 210,
      stock: 30,
      categoryId: categoryMap['t-shirts']
    },
    {
      name: 'Streetwear Graphic Typography Tee',
      description: 'เสื้อยืดลายกราฟิกสตรีทแวร์ ลายสกรีนแน่น ทนนาน',
      price: 390,
      imageUrl: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&q=80',
      soldCount: 180,
      stock: 25,
      categoryId: categoryMap['t-shirts']
    },

    // --- เสื้อกันหนาว (Sweaters) ---
    {
      name: 'Tommy Hilfiger Classic Pullover Sweater',
      description: 'เสื้อกันหนาวไหมพรมผ้านุ่ม อบอุ่น สไตล์วินเทจคลาสสิก',
      price: 690,
      originalPrice: 890,
      imageUrl: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=800&q=80',
      soldCount: 150,
      discountBadge: '-20%',
      isAd: true,
      stock: 15,
      categoryId: categoryMap['sweaters']
    },
    {
      name: 'Vintage Knit Crewneck Sweater',
      description: 'เสื้อสเวตเตอร์ไหมพรมทอลาย ลุควินเทจเกาหลี',
      price: 590,
      originalPrice: 790,
      imageUrl: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
      soldCount: 95,
      stock: 20,
      categoryId: categoryMap['sweaters']
    },
    {
      name: 'Cozy Oversized Fleece Hoodie Sweater',
      description: 'เสื้อฮู้ดดี้กันหนาวซับขนเฟอร์นุ่ม ทรงโอเวอร์ไซส์ใส่สบาย',
      price: 750,
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&q=80',
      soldCount: 120,
      stock: 18,
      categoryId: categoryMap['sweaters']
    },

    // --- เสื้อแจ็คเก็ต (Jackets) ---
    {
      name: 'Carhartt Detroit Canvas Work Jacket',
      description: 'แจ็คเก็ตทำงานผ้าแคนวาสหนาพิเศษ ทนทาน สไตล์เวิร์กแวร์วินเทจ',
      price: 1450,
      originalPrice: 1850,
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
      soldCount: 89,
      discountBadge: '-20%',
      isAd: false,
      stock: 12,
      categoryId: categoryMap['jackets']
    },
    {
      name: 'Retro Adidas 3-Stripes Track Jacket',
      description: 'แจ็คเก็ตวอร์มทรงวินเทจโลโก้ปัก คลาสสิกไอคอนิก',
      price: 1100,
      originalPrice: 1500,
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80',
      soldCount: 88,
      stock: 10,
      categoryId: categoryMap['jackets']
    },
    {
      name: 'Classic Biker Leather Jacket Black',
      description: 'เสื้อแจ็คเก็ตหนังทรงไบค์เกอร์ สีดำสุดเท่ ปรับทรงพอดีตัว',
      price: 1890,
      originalPrice: 2400,
      imageUrl: 'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800&q=80',
      soldCount: 65,
      stock: 8,
      categoryId: categoryMap['jackets']
    },

    // --- เสื้อวินเทจ (Vintage) ---
    {
      name: 'Vintage 90s Harley Davidson Eagle Graphic Tee',
      description: 'เสื้อยืดวินเทจยุค 90s ลายอินทรีย์ฮาร์ลีย์ งานเฟดแท้ตามธรรมชาติ',
      price: 1500,
      originalPrice: 2000,
      imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80',
      soldCount: 45,
      discountBadge: '-25%',
      isAd: true,
      stock: 5,
      categoryId: categoryMap['vintage']
    },
    {
      name: 'Vintage 90s Nike Colorblock Windbreaker',
      description: 'แจ็คเก็ตผ้าร่มคัลเลอร์บล็อกวินเทจไนกี้ 90s สภาพดีเยี่ยม',
      price: 890,
      originalPrice: 1200,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
      soldCount: 120,
      discountBadge: '-25%',
      stock: 7,
      categoryId: categoryMap['vintage']
    },
    {
      name: 'Rare 80s Rock Band Tour Vintage Tee',
      description: 'เสื้อยืดวงร็อคยุค 80s ของแท้หายาก ผ้าบาง ตะเข็บเดียว',
      price: 2200,
      imageUrl: 'https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&q=80',
      soldCount: 30,
      stock: 3,
      categoryId: categoryMap['vintage']
    }
  ];

  for (const product of MOCK_PRODUCTS) {
    await prisma.product.create({
      data: product
    });
  }

  console.log('Seeded 4 categories and 12 products successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
