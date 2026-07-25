import { auth } from '@/auth';
import ProfileClient from './ProfileClient';

export default async function ProfilePage() {
  const session = await auth();

  return <ProfileClient user={session?.user} />;
}
