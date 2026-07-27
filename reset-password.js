const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];
  const newPassword = process.argv[3] || '123456'; // Default to 123456 if not provided

  if (!email) {
    console.error('กรุณาระบุอีเมลที่ต้องการเปลี่ยนรหัสผ่าน\nตัวอย่าง: node reset-password.js admin@example.com 123456');
    process.exit(1);
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const user = await prisma.user.update({
      where: { email: email },
      data: { password: hashedPassword }
    });
    console.log(`✅ สำเร็จ! รีเซ็ตรหัสผ่านสำหรับ ${user.email} เป็น "${newPassword}" เรียบร้อยแล้ว`);
  } catch (error) {
    console.error(`❌ เกิดข้อผิดพลาด: ไม่พบผู้ใช้งานที่มีอีเมล ${email} หรือเชื่อมต่อฐานข้อมูลไม่ได้`);
    console.error(error);
  }
}

main().finally(() => prisma.$disconnect());
