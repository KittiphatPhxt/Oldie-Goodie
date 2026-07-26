# 🌐 Oldie Goodie API Documentation

เอกสารนี้รวบรวมเส้นทาง API (API Routes) ทั้งหมดที่มีในโปรเจกต์ ทั้งส่วนที่เป็น REST API สำหรับเชื่อมต่อกับระบบภายนอก (เช่น Mobile App หรือ Webhook) และ Server Actions ที่ใช้เชื่อมต่อภายใน Next.js เอง

---

## 1. REST API Endpoints
ไฟล์เหล่านี้อยู่ในโฟลเดอร์ `src/app/api/...` ใช้สำหรับให้ระบบภายนอกยิง HTTP Request เข้ามาได้โดยตรง (รับ/ส่งข้อมูลเป็น JSON)

### 🛍️ Products API (`/api/products`)
| Method | Endpoint | Description | Query / Body |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/products` | ดึงรายการสินค้าทั้งหมด (รองรับการค้นหาและตัวกรอง) | `?search=xx` (ค้นหาชื่อ), `?category=id` (หมวดหมู่), `?minPrice=xx&maxPrice=xx` (ช่วงราคา), `?status=xx` (สถานะ) |
| **POST** | `/api/products` | สร้างสินค้าใหม่ (ต้องใช้ Admin API Key) | **Body:** `{ name, description, price, stock, categoryId, status, imageUrl, sizes, colors }` |

### 📦 Orders API (`/api/orders`)
| Method | Endpoint | Description | Query / Body |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/orders` | ดึงรายการคำสั่งซื้อของ User ปัจจุบัน (ต้องแนบ Session/Token) | ไม่มี |
| **POST** | `/api/orders` | สร้างคำสั่งซื้อใหม่ (ตัดสต๊อกอัตโนมัติ) | **Body:** `{ cartItems, totalAmount, addressId, paymentMethod, slipUrl }` |

### 🔒 Authentication API (`/api/auth`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **ALL** | `/api/auth/[...nextauth]` | จัดการระบบ Login/Logout อัตโนมัติโดย NextAuth.js (รองรับ Credentials และ OAuth) |

### 🚧 Placeholder API (เตรียมไว้สำหรับอนาคต)
เส้นทางเหล่านี้เตรียมไฟล์ไว้แล้ว (ส่งค่าคืนเป็น 200 OK) รอการเชื่อมต่อระบบจริง:
* `GET /api/cart` - สำหรับจัดการตะกร้าสินค้าผ่าน REST
* `GET /api/payment` - สำหรับรับ Webhook จาก Omise/Stripe
* `GET /api/shipping` - สำหรับดึงค่าขนส่งหรือรับ Webhook จากไปรษณีย์ไทย/Flash
* `GET /api/upload` - สำหรับจัดการอัปโหลดไฟล์/รูปภาพ

---

## 2. Server Actions (Internal API)
เนื่องจากเราใช้ Next.js 15 (App Router) การติดต่อข้อมูลระหว่างหน้าเว็บกับฐานข้อมูลส่วนใหญ่จะทำงานผ่าน **Server Actions** (อยู่ในโฟลเดอร์ `src/app/actions/...`) ซึ่งเร็วกว่าและปลอดภัยกว่า REST API ปกติ

### 👤 Profile & User Actions (`actions/profile.ts`)
* `updateProfile(data)`: อัปเดตข้อมูลส่วนตัว (ชื่อ, รูปภาพ)
* `updateAddress(data)`: จัดการที่อยู่จัดส่งของลูกค้า

### 🛒 Checkout Actions (`actions/checkout.ts`)
* `createOrder(data)`: สร้างคำสั่งซื้อใหม่ (แบบ Transaction - บันทึกที่อยู่, ดึงตะกร้า, สร้างบิล, สร้างรายการจ่ายเงิน และตัดตะกร้าทิ้งในรอบเดียว)

### 📦 Order & Tracking Actions (`actions/orders.ts`)
* `getUserOrders()`: ดึงประวัติคำสั่งซื้อทั้งหมดของลูกค้า (พร้อมสถานะการจัดส่งและเลขพัสดุ)
* `getOrderById(orderId)`: ดึงรายละเอียดคำสั่งซื้อรายตัว (สำหรับการเช็คสถานะ)

### 👑 Admin Actions (`actions/admin.ts`)
* `updateOrderTracking(orderId, trackingNo, shippingProvider)`: บันทึกเลขพัสดุและเปลี่ยนสถานะเป็น "จัดส่งแล้ว (SHIPPED)"
* `verifyOrderPayment(orderId, status)`: อนุมัติหรือปฏิเสธสลิปโอนเงิน (หากปฏิเสธ ระบบจะคืนสต๊อกสินค้าให้อัตโนมัติ)
* `updateOrderStatus(orderId, newStatus)`: เปลี่ยนแปลงสถานะคำสั่งซื้อแบบกำหนดเอง

---
*หมายเหตุ: API และ Actions ทั้งหมดเชื่อมต่อกับฐานข้อมูล PostgreSQL ผ่าน Prisma ORM อย่างสมบูรณ์แล้ว*
