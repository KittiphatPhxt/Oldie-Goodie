import 'server-only';

import { auth } from '@/auth';

export const ADMIN_ROLES = ['ADMIN', 'MANAGER', 'STAFF'] as const;

export async function getAuthenticatedUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    role: (session.user as { role?: string }).role || 'CUSTOMER',
  };
}

export function hasAdminAccess(role?: string | null) {
  return ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number]);
}

