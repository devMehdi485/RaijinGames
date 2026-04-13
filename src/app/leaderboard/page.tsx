import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import LeaderboardClient from "./LeaderboardClient";

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: session } = await supabase.auth.getSession();
  return <LeaderboardClient userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
