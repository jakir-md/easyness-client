import ProfileClient from "@/components/modules/dashboard/ProfileClient";
import { getUserInfo } from "@/services/auth/getUserInfo";
import { redirect } from "next/navigation";

export default async function MyProfilePage() {
  const auth = await getUserInfo();
  if (!auth.isAuthenticated || !auth.user) redirect("/login");
  return <ProfileClient user={auth.user} />;
}
