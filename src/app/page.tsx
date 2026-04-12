import AuthForm from "@/components/AuthForm";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      {/* Background kanji watermark */}
      <div className={styles.kanji} aria-hidden="true">雷神</div>

      {/* Lightning bolts */}
      <svg className={styles.bolt} width="50" height="100" viewBox="0 0 80 160" aria-hidden="true">
        <path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a" />
      </svg>
      <svg className={styles.bolt2} width="35" height="70" viewBox="0 0 80 160" aria-hidden="true">
        <path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a" />
      </svg>

      {/* Nav */}
      <nav className={styles.nav}>
        <div className={styles.logo}>
          RAIJIN <span className={styles.logoSub}>GAMES</span>
        </div>
      </nav>

      {/* Hero */}
      <section className={styles.hero}>
        <h1 className={styles.title}>
          VIENS
          <br />
          <span className={styles.accent}>AURA FARM</span>
        </h1>
        <p className={styles.subtitle}>
          Quiz / mini jeu anime, manga et pop culture.
          <br />
          Affronte tes amis et fais leur du mal.
        </p>
        <div className={styles.line} />
      </section>

      {/* Auth */}
      <section className={styles.authWrap}>
        <AuthForm />
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        Raijin Games &mdash; 2026
      </footer>
    </main>
  );
}
