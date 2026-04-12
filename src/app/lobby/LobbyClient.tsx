"use client";

import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import styles from "./lobby.module.css";

export default function LobbyClient({ userId }: { userId: string }) {
  const supabase = createClient();
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <main className={styles.main}>
      <nav className={styles.nav}>
        <div className={styles.logo}>
          RAIJIN <span className={styles.logoSub}>GAMES</span>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          DECONNEXION
        </button>
      </nav>

      <section className={styles.content}>
        <h1 className={styles.title}>LOBBY</h1>
        <p className={styles.subtitle}>
          Bienvenue dans l'arene. Le lobby arrive bientot.
        </p>
        <div className={styles.line} />
        <p className={styles.userId}>ID: {userId}</p>
      </section>
    </main>
  );
}
