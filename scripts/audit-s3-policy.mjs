import 'dotenv/config';
import {
  GetBucketPolicyCommand,
  GetPublicAccessBlockCommand,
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
  const [policyResult, accessResult] = await Promise.all([
    s3.send(new GetBucketPolicyCommand({ Bucket: bucket })),
    s3.send(new GetPublicAccessBlockCommand({ Bucket: bucket })),
  ]);
  const policy = policyResult.Policy ? JSON.parse(policyResult.Policy) : null;
  console.log(JSON.stringify({
    publicAccessBlock: accessResult.PublicAccessBlockConfiguration,
    statements: Array.isArray(policy?.Statement)
      ? policy.Statement.map((statement) => ({
          effect: statement.Effect,
          action: statement.Action,
          resource: statement.Resource,
        }))
      : [],
  }));
} finally {
  s3.destroy();
}
