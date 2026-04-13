import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ResultsClient from "./ResultsClient";

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: session } = await supabase.auth.getSession();
  return <ResultsClient sessionId={id} userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
