import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ProfileClient from "./ProfileClient";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: session } = await supabase.auth.getSession();
  return <ProfileClient userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
