import type { Metadata } from "next";
import "@/styles/globals.css";
import BottomNav from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "Raijin Games",
  description: "Quiz / mini jeu anime, manga et pop culture. Affronte tes amis et fais leur du mal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
