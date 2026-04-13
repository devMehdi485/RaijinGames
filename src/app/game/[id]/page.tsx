import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import GameClient from "./GameClient";

export default async function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: session } = await supabase.auth.getSession();
  return <GameClient sessionId={id} userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
