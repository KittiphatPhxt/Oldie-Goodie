import 'server-only';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from '@/lib/s3';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 25_000;

type GeminiSlipData = {
  isPaymentSlip: boolean;
  isPromptPay: boolean;
  amount: number | null;
  transactionId: string | null;
  transferredAt: string | null;
  receiverName: string | null;
  receiverMatchesExpected: boolean | null;
  imageQuality: 'CLEAR' | 'PARTIAL' | 'BLURRY' | 'UNREADABLE';
  suspicious: boolean;
  issues: string[];
  confidence: number;
};

export type SlipVerificationResult = {
  status: 'PASSED' | 'REVIEW' | 'FAILED' | 'UNAVAILABLE';
  message: string;
  transactionId: string | null;
  data: GeminiSlipData | null;
};

function unavailable(message: string): SlipVerificationResult {
  return {
    status: 'UNAVAILABLE',
    message,
    transactionId: null,
    data: null,
  };
}

async function loadSlipImage(
  reference: string,
  signal: AbortSignal,
): Promise<{ contentType: string; imageBytes: Buffer }> {
  const url = new URL(reference);
  if (url.protocol === 's3:') {
    const configuredBucket = process.env.AWS_S3_BUCKET_NAME;
    if (!configuredBucket || url.hostname !== configuredBucket) {
      throw new Error('แหล่งจัดเก็บหลักฐานการชำระเงินไม่ถูกต้อง');
    }
    const key = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
    if (!key.startsWith('private/payment-slips/')) {
      throw new Error('ตำแหน่งหลักฐานการชำระเงินไม่ถูกต้อง');
    }

    const object = await s3Client.send(new GetObjectCommand({
      Bucket: configuredBucket,
      Key: key,
    }));
    if (!object.Body) throw new Error('ไม่พบไฟล์หลักฐานการชำระเงิน');

    return {
      contentType: object.ContentType?.split(';')[0] || '',
      imageBytes: Buffer.from(await object.Body.transformToByteArray()),
    };
  }

  const imageResponse = await fetch(reference, {
    signal,
    cache: 'no-store',
  });
  if (!imageResponse.ok) throw new Error('ไม่สามารถอ่านไฟล์หลักฐานการชำระเงินได้');

  return {
    contentType: imageResponse.headers.get('content-type')?.split(';')[0] || '',
    imageBytes: Buffer.from(await imageResponse.arrayBuffer()),
  };
}

function parseGeminiJson(raw: string): GeminiSlipData {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
  const parsed = JSON.parse(cleaned) as Partial<GeminiSlipData>;

  return {
    isPaymentSlip: parsed.isPaymentSlip === true,
    isPromptPay: parsed.isPromptPay === true,
    amount: typeof parsed.amount === 'number' && Number.isFinite(parsed.amount) ? parsed.amount : null,
    transactionId: typeof parsed.transactionId === 'string' && parsed.transactionId.trim()
      ? parsed.transactionId.trim()
      : null,
    transferredAt: typeof parsed.transferredAt === 'string' && parsed.transferredAt.trim()
      ? parsed.transferredAt.trim()
      : null,
    receiverName: typeof parsed.receiverName === 'string' && parsed.receiverName.trim()
      ? parsed.receiverName.trim()
      : null,
    receiverMatchesExpected: typeof parsed.receiverMatchesExpected === 'boolean'
      ? parsed.receiverMatchesExpected
      : null,
    imageQuality: ['CLEAR', 'PARTIAL', 'BLURRY', 'UNREADABLE'].includes(String(parsed.imageQuality))
      ? parsed.imageQuality as GeminiSlipData['imageQuality']
      : 'UNREADABLE',
    suspicious: parsed.suspicious === true,
    issues: Array.isArray(parsed.issues)
      ? parsed.issues.filter((issue): issue is string => typeof issue === 'string').slice(0, 10)
      : [],
    confidence: typeof parsed.confidence === 'number'
      ? Math.min(1, Math.max(0, parsed.confidence))
      : 0,
  };
}

function evaluateResult(data: GeminiSlipData, expectedAmount: number): SlipVerificationResult {
  if (!data.isPaymentSlip) {
    return {
      status: 'FAILED',
      message: 'ภาพที่แนบมาไม่ใช่หลักฐานการชำระเงิน',
      transactionId: data.transactionId,
      data,
    };
  }

  if (!data.isPromptPay) {
    return {
      status: 'FAILED',
      message: 'หลักฐานที่แนบมาไม่ใช่รายการชำระเงินผ่านพร้อมเพย์คิวอาร์',
      transactionId: data.transactionId,
      data,
    };
  }

  if (data.amount === null || Math.abs(data.amount - expectedAmount) > 0.01) {
    return {
      status: 'FAILED',
      message: data.amount === null
        ? 'ไม่สามารถอ่านยอดชำระเงินจากหลักฐานได้'
        : `ยอดเงินในหลักฐานไม่ตรงกับยอดคำสั่งซื้อ ${expectedAmount.toLocaleString('th-TH')} บาท`,
      transactionId: data.transactionId,
      data,
    };
  }

  if (data.receiverMatchesExpected === false) {
    return {
      status: 'FAILED',
      message: 'ชื่อบัญชีผู้รับในหลักฐานไม่ตรงกับชื่อบัญชีของร้านค้า',
      transactionId: data.transactionId,
      data,
    };
  }

  if (
    data.imageQuality === 'BLURRY'
    || data.imageQuality === 'UNREADABLE'
  ) {
    return {
      status: 'REVIEW',
      message: 'ภาพหลักฐานไม่ชัดเจนจนไม่สามารถยืนยันข้อมูลได้ กรุณาถ่ายภาพหรือบันทึกสลิปใหม่แล้วอัปโหลดอีกครั้ง',
      transactionId: data.transactionId,
      data,
    };
  }

  if (data.imageQuality === 'PARTIAL') {
    return {
      status: 'REVIEW',
      message: 'ภาพหลักฐานแสดงข้อมูลไม่ครบถ้วน กรุณาอัปโหลดภาพสลิปฉบับเต็มโดยไม่ตัดขอบ',
      transactionId: data.transactionId,
      data,
    };
  }

  if (data.suspicious) {
    return {
      status: 'REVIEW',
      message: 'ระบบพบลักษณะผิดปกติในหลักฐานการชำระเงิน กรุณาตรวจสอบและอัปโหลดสลิปต้นฉบับอีกครั้ง',
      transactionId: data.transactionId,
      data,
    };
  }

  if (!data.transactionId) {
    return {
      status: 'REVIEW',
      message: 'ไม่สามารถอ่านเลขอ้างอิงธุรกรรมได้ กรุณาอัปโหลดสลิปที่แสดงเลขอ้างอิงอย่างชัดเจน',
      transactionId: null,
      data,
    };
  }

  if (data.receiverMatchesExpected !== true) {
    return {
      status: 'REVIEW',
      message: 'ไม่สามารถยืนยันชื่อบัญชีผู้รับจากหลักฐานได้ กรุณาอัปโหลดสลิปที่แสดงชื่อผู้รับอย่างชัดเจน',
      transactionId: data.transactionId,
      data,
    };
  }

  if (data.confidence < 0.85) {
    return {
      status: 'REVIEW',
      message: 'ระบบยังไม่มั่นใจในข้อมูลของหลักฐาน กรุณาอัปโหลดสลิปต้นฉบับที่มีความคมชัดมากขึ้น',
      transactionId: data.transactionId,
      data,
    };
  }

  return {
    status: 'PASSED',
    message: 'Gemini ตรวจพบว่ายอดเงินและข้อมูลหลักในสลิปสอดคล้องกับคำสั่งซื้อ',
    transactionId: data.transactionId,
    data,
  };
}

export async function analyzePromptPaySlip(input: {
  slipUrl: string;
  expectedAmount: number;
}): Promise<SlipVerificationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return unavailable('ยังไม่ได้กำหนดคีย์สำหรับระบบตรวจสอบสลิป Gemini');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const { contentType, imageBytes } = await loadSlipImage(input.slipUrl, controller.signal);
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(contentType)) {
      return unavailable('ชนิดไฟล์หลักฐานการชำระเงินไม่รองรับการตรวจสอบ');
    }

    if (imageBytes.byteLength === 0 || imageBytes.byteLength > MAX_IMAGE_BYTES) {
      return unavailable('ไฟล์หลักฐานการชำระเงินมีขนาดไม่เหมาะสม');
    }

    const expectedReceiver = process.env.PROMPTPAY_ACCOUNT_NAME?.trim();
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.6-flash';
    const prompt = [
      'ตรวจสอบภาพนี้ในฐานะหลักฐานการชำระเงินของประเทศไทย',
      'อ่านข้อความตามที่มองเห็นเท่านั้น ห้ามคาดเดาหรือสร้างข้อมูลที่ไม่มีในภาพ',
      'ระบุว่าเป็นสลิปพร้อมเพย์หรือไม่ ยอดเงิน เลขอ้างอิง วันเวลา ชื่อผู้รับ คุณภาพภาพ และสัญญาณผิดปกติ',
      'ห้ามส่งคืนชื่อผู้โอน หมายเลขโทรศัพท์ หรือหมายเลขบัญชีใด ๆ',
      `ยอดเงินที่คำสั่งซื้อต้องชำระคือ ${input.expectedAmount.toFixed(2)} บาท`,
      expectedReceiver
        ? `ชื่อบัญชีผู้รับที่คาดหวังคือ "${expectedReceiver}" ให้เปรียบเทียบอย่างระมัดระวังและกำหนด receiverMatchesExpected`
        : 'ไม่ได้กำหนดชื่อบัญชีผู้รับ ให้ตั้ง receiverMatchesExpected เป็น null',
      'ค่า confidence ต้องอยู่ระหว่าง 0 ถึง 1 และ issues ต้องเป็นคำอธิบายภาษาไทยแบบสั้น',
    ].join('\n');

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: contentType,
                  data: imageBytes.toString('base64'),
                },
              },
            ],
          }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                isPaymentSlip: { type: 'BOOLEAN' },
                isPromptPay: { type: 'BOOLEAN' },
                amount: { type: 'NUMBER', nullable: true },
                transactionId: { type: 'STRING', nullable: true },
                transferredAt: { type: 'STRING', nullable: true },
                receiverName: { type: 'STRING', nullable: true },
                receiverMatchesExpected: { type: 'BOOLEAN', nullable: true },
                imageQuality: { type: 'STRING', enum: ['CLEAR', 'PARTIAL', 'BLURRY', 'UNREADABLE'] },
                suspicious: { type: 'BOOLEAN' },
                issues: { type: 'ARRAY', items: { type: 'STRING' } },
                confidence: { type: 'NUMBER' },
              },
              required: [
                'isPaymentSlip',
                'isPromptPay',
                'amount',
                'transactionId',
                'transferredAt',
                'receiverName',
                'receiverMatchesExpected',
                'imageQuality',
                'suspicious',
                'issues',
                'confidence',
              ],
            },
          },
        }),
      },
    );

    if (!geminiResponse.ok) {
      console.error('Gemini slip verification request failed:', geminiResponse.status);
      return unavailable('ระบบตรวจสอบสลิปอัตโนมัติไม่พร้อมใช้งานในขณะนี้');
    }

    const response = await geminiResponse.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = response.candidates?.[0]?.content?.parts?.find((part) => part.text)?.text;
    if (!rawText) {
      return unavailable('ระบบตรวจสอบสลิปไม่สามารถสรุปผลจากภาพได้');
    }

    return evaluateResult(parseGeminiJson(rawText), input.expectedAmount);
  } catch (error) {
    console.error('Gemini slip verification failed:', error instanceof Error ? error.message : 'Unknown error');
    return unavailable('ไม่สามารถตรวจสอบสลิปอัตโนมัติได้ กรุณาให้ผู้ดูแลตรวจสอบ');
  } finally {
    clearTimeout(timeout);
  }
}
