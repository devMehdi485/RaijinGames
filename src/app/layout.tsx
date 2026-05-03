import type { Metadata } from "next";
import "@/styles/globals.css";
import BottomNav from "@/components/BottomNav";
import { headers } from "next/headers";

export const metadata: Metadata = {
  title: "Raijin Games",
  description: "Quiz / mini jeu anime, manga et pop culture. Affronte tes amis et fais leur du mal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const headerList = headers();
  const pathname =
    headerList.get("x-invoke-path")?.split("?")[0] ??
    headerList.get("x-next-url")?.split("?")[0] ??
    "/";

  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        {children}
        {pathname !== "/" && <BottomNav />}
      </body>
    </html>
  );
}
