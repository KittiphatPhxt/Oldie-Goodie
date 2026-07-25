const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error('กรุณาระบุอีเมลที่ต้องการตั้งเป็น Admin\nตัวอย่าง: node make-admin.js user@example.com');
    process.exit(1);
  }

  try {
    const user = await prisma.user.update({
      where: { email: email },
      data: { role: 'ADMIN' }
    });
    console.log(`✅ สำเร็จ! ตั้งค่าสิทธิ์ให้ ${user.email} เป็น "ADMIN" เรียบร้อยแล้ว`);
  } catch (error) {
    console.error(`❌ เกิดข้อผิดพลาด: ไม่พบผู้ใช้งานที่มีอีเมล ${email}`);
  }
}

main().finally(() => prisma.$disconnect());
