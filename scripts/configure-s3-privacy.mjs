import 'dotenv/config';
import {
  PutBucketPolicyCommand,
  PutPublicAccessBlockCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const bucket = process.env.AWS_S3_BUCKET_NAME;
const region = process.env.AWS_REGION || 'ap-southeast-1';
if (!bucket) throw new Error('ไม่พบการตั้งค่า AWS_S3_BUCKET_NAME');

const s3 = new S3Client({
  region,
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
    ? {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      }
    : undefined,
});

try {
  await s3.send(new PutPublicAccessBlockCommand({
    Bucket: bucket,
    PublicAccessBlockConfiguration: {
      BlockPublicAcls: true,
      IgnorePublicAcls: true,
      BlockPublicPolicy: false,
      RestrictPublicBuckets: false,
    },
  }));

  await s3.send(new PutBucketPolicyCommand({
    Bucket: bucket,
    Policy: JSON.stringify({
      Version: '2012-10-17',
      Statement: [{
        Sid: 'AllowPublicStoreImagesOnly',
        Effect: 'Allow',
        Principal: '*',
        Action: 's3:GetObject',
        Resource: `arn:aws:s3:::${bucket}/uploads/*`,
      }],
    }),
  }));

  console.log(JSON.stringify({
    configured: true,
    publicPrefix: 'uploads/',
    privatePrefix: 'private/',
  }));
} finally {
  s3.destroy();
}
