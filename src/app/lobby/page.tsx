import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import LobbyClient from "./LobbyClient";

export default async function LobbyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  return <LobbyClient userId={user.id} />;
}
