// src/app/lobby/page.tsx
import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import LobbyClient from "./LobbyClient";

export default async function LobbyPage() {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) redirect("/");

  const { data: profile } = await supabase
    .from("users")
    .select("*, current_rank:ranks(label), equipped_title:titles(label)")
    .eq("id", session.user.id)
    .single();

  return <LobbyClient profile={profile} token={session.access_token} />;
}