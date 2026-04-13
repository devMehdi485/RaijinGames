import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import ShopClient from "./ShopClient";

export default async function ShopPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const { data: session } = await supabase.auth.getSession();
  return <ShopClient userId={user.id} token={session?.data?.session?.access_token || ""} />;
}
