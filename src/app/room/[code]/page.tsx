import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import RoomClient from "./RoomClient";

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: session } = await supabase.auth.getSession();

  return <RoomClient code={code} userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
