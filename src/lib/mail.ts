import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';

interface SendPasswordResetEmailParams {
  email: string;
  token: string;
}

export async function sendPasswordResetEmail({ email, token }: SendPasswordResetEmailParams) {
  const domain = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const resetLink = `${domain}/th/reset-password?token=${token}`;

  const htmlContent = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 35px 25px; text-align: center; border-bottom: 4px solid #38bdf8;">
        <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase;">Oldie Goodie</h1>
        <p style="color: #94a3b8; margin: 8px 0 0 0; font-size: 14px; letter-spacing: 0.5px;">Premium Second-hand & Streetwear</p>
      </div>
      
      <div style="padding: 45px 35px; color: #334155; background-color: #ffffff;">
        <h2 style="color: #0f172a; font-size: 22px; margin-top: 0; margin-bottom: 20px; font-weight: 700;">แจ้งเตือนการขอเปลี่ยนแปลงรหัสผ่าน</h2>
        <p style="font-size: 15px; line-height: 1.7; margin-bottom: 28px; color: #475569;">
          เรียน ท่านผู้ใช้งานบัญชี <strong>${email}</strong><br><br>
          ทางระบบได้รับคำร้องขอเพื่อดำเนินการรีเซ็ตรหัสผ่านสำหรับบัญชีของท่าน หากท่านเป็นผู้ดำเนินการคำร้องขอนี้ กรุณาคลิกที่ปุ่มด้านล่างเพื่อเข้าสู่กระบวนการตั้งค่ารหัสผ่านใหม่
        </p>
        
        <div style="text-align: center; margin: 40px 0;">
          <a href="${resetLink}" style="background-color: #0f172a; color: #ffffff; padding: 16px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2); transition: all 0.2s ease;">
            ดำเนินการตั้งรหัสผ่านใหม่
          </a>
        </div>

        <div style="background-color: #f8fafc; border-left: 4px solid #cbd5e1; padding: 16px; margin-bottom: 0;">
          <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0;">
            <strong>หมายเหตุเพื่อความปลอดภัย:</strong><br>
            • ลิงก์สำหรับดำเนินการนี้ มีอายุการใช้งาน 1 ชั่วโมง<br>
            • หากท่านไม่ได้เป็นผู้ร้องขอการเปลี่ยนแปลงในครั้งนี้ ท่านสามารถเพิกเฉยต่ออีเมลฉบับนี้ได้ทันที โดยบัญชีและรหัสผ่านเดิมของท่านจะยังคงปลอดภัย
          </p>
        </div>
      </div>

      <div style="background-color: #f1f5f9; padding: 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
        <p style="margin: 0; font-weight: 500;">&copy; ${new Date().getFullYear()} Oldie Goodie Co., Ltd. สงวนลิขสิทธิ์</p>
        <p style="margin: 8px 0 0 0; line-height: 1.5;">หากปุ่มด้านบนไม่สามารถคลิกได้ กรุณาคัดลอกลิงก์ด้านล่างไปวางในเบราว์เซอร์ของท่าน:<br><span style="color: #3b82f6; word-break: break-all; display: inline-block; margin-top: 4px;">${resetLink}</span></p>
      </div>
    </div>
  `;

  // 1. Check for SendGrid
  if (process.env.SENDGRID_API_KEY && process.env.SENDGRID_API_KEY !== "") {
    try {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      await sgMail.send({
        to: email,
        from: process.env.SENDGRID_FROM_EMAIL || 'support@oldie-goodie.com',
        subject: '🔒 ร้องขอการรีเซ็ตรหัสผ่าน - Oldie Goodie',
        html: htmlContent,
      });
      console.log(`✅ [SendGrid] Password reset email sent to: ${email}`);
      return { success: true, provider: 'SendGrid' };
    } catch (error) {
      console.error('❌ [SendGrid] Failed to send email:', error);
    }
  }

  // 2. Check for Resend API Key
  if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== "") {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: 'Oldie Goodie <onboarding@resend.dev>',
          to: email,
          subject: '🔒 ร้องขอการรีเซ็ตรหัสผ่าน - Oldie Goodie',
          html: htmlContent,
        }),
      });
      if (res.ok) {
        console.log(`✅ [Resend] Password reset email sent to: ${email}`);
        return { success: true, provider: 'Resend' };
      } else {
        const errData = await res.json();
        console.error('❌ [Resend] Failed to send email:', errData);
      }
    } catch (error) {
      console.error('❌ [Resend] Failed to send email:', error);
    }
  }

  // 3. Check for Gmail / SMTP via Nodemailer
  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS, // Needs to be App Password from Google Account
        },
      });

      await transporter.sendMail({
        from: `"Oldie Goodie Support" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: '🔒 ร้องขอการรีเซ็ตรหัสผ่าน - Oldie Goodie',
        html: htmlContent,
      });
      console.log(`✅ [Nodemailer/Gmail] Password reset email sent to: ${email}`);
      return { success: true, provider: 'Gmail' };
    } catch (error) {
      console.error('❌ [Nodemailer/Gmail] Failed to send email:', error);
    }
  }

  // 4. Fallback (Development/Local Console Output)
  console.log('\n====================================================================');
  console.log('⚠️  [EMAIL PROVIDER NOT CONFIGURED] Fallback to Console Logging ⚠️');
  console.log('====================================================================');
  console.log(`📧 To      : ${email}`);
  console.log(`🔗 Link    : ${resetLink}`);
  console.log('====================================================================\n');

  return { 
    success: true, 
    provider: 'Console Fallback', 
    warning: 'ยังไม่ได้ตั้งค่าคีย์อีเมล (SENDGRID_API_KEY, RESEND_API_KEY หรือ GMAIL_USER) ลิงก์ถูกพิมพ์ใน Console เท่านั้น' 
  };
}
