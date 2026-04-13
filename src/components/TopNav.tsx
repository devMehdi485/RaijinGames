"use client";
import styles from "./TopNav.module.css";
import Link from "next/link";

interface TopNavProps {
  coins?: number;
  username?: string;
  showBack?: boolean;
  backHref?: string;
}

export default function TopNav({ coins = 0, username = "", showBack, backHref = "/lobby" }: TopNavProps) {
  const initials = username.slice(0, 2).toUpperCase() || "??";

  return (
    <nav className={styles.nav}>
      {showBack ? (
        <Link href={backHref} className={styles.backBtn}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M10 7L5 12L10 17" strokeLinecap="square"/></svg>
          RETOUR
        </Link>
      ) : (
        <div className={styles.logo}>
          <svg width="12" height="18" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a"/></svg>
          RAIJIN <span className={styles.logoSub}>GAMES</span>
        </div>
      )}
      <div className={styles.right}>
        <div className={styles.coins}>
          <svg width="10" height="14" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="#0a0a0a"/></svg>
          {coins}
        </div>
        <Link href="/profile" className={styles.avatar}>{initials}</Link>
      </div>
    </nav>
  );
}
