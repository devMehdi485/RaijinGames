import AuthForm from "@/components/AuthForm";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.kanji} aria-hidden="true">雷神</div>
      <svg className={styles.bolt} width="50" height="100" viewBox="0 0 80 160" aria-hidden="true"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a"/></svg>
      <svg className={styles.bolt2} width="35" height="70" viewBox="0 0 80 160" aria-hidden="true"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a"/></svg>
      <nav className={styles.nav}><div className={styles.logo}>RAIJIN <span className={styles.logoSub}>GAMES</span></div></nav>
      <section className={styles.hero}>
        <h1 className={styles.title}>YOKOSO<br /><span className={styles.accent}>WATASHI NO RAIJIN SOCIETY</span></h1>
        <p className={styles.subtitle}>Quiz / mini jeu anime, manga et pop culture.<br />Affronte tes amis et fais leur du mal.</p>
        <div className={styles.line} />
      </section>
      <section className={styles.authWrap}><AuthForm /></section>
      <footer className={styles.footer}>Raijin Games &mdash; 2026</footer>
    </main>
  );
}
