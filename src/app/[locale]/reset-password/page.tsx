import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import {
  getPasswordResetTokenCandidates,
  isPasswordResetTokenFormatValid,
} from '@/lib/password-reset-token';
import ResetPasswordClient from './ResetPasswordClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string | string[] }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const query = await searchParams;
  const token = typeof query.token === 'string' ? query.token : '';

  if (!isPasswordResetTokenFormatValid(token)) {
    redirect('/forgot-password');
  }

  const resetToken = await prisma.passwordResetToken.findFirst({
    where: {
      token: {
        in: getPasswordResetTokenCandidates(token),
      },
      expires: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
    },
  });

  if (!resetToken) {
    redirect('/forgot-password');
  }

  return <ResetPasswordClient token={token} />;
}
