# การเริ่มใช้งาน Prisma Migrate กับฐานข้อมูลเดิม

Migration `20260728000000_baseline` เป็นโครงสร้างเริ่มต้นที่สร้างจาก `prisma/schema.prisma`

ฐานข้อมูล Production มีตารางอยู่แล้ว จึงต้องทำเครื่องหมาย Baseline เพียงครั้งเดียวก่อนใช้ `prisma migrate deploy`:

```powershell
npx prisma migrate resolve --applied 20260728000000_baseline
npx prisma migrate deploy
```

ห้ามรัน `prisma migrate reset` กับฐานข้อมูล Production เพราะคำสั่งดังกล่าวจะลบข้อมูลทั้งหมด

