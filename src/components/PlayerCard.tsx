"use client";
import styles from "./PlayerCard.module.css";

interface PlayerCardProps {
  username: string;
  title?: string;
  rank?: string;
  elo?: number;
  gamesPlayed?: number;
  winrate?: number;
  streak?: number;
  level?: number;
  xp?: number;
  xpNext?: number;
}

export default function PlayerCard({
  username, title = "Debutant", rank = "Argent II", elo = 1000,
  gamesPlayed = 0, winrate = 0, streak = 0, level = 1, xp = 0, xpNext = 500,
}: PlayerCardProps) {
  const initials = username.slice(0, 2).toUpperCase();
  const xpPercent = xpNext > 0 ? Math.min(100, Math.round((xp / xpNext) * 100)) : 0;

  return (
    <div className={styles.card}>
      <div className={styles.cornerTL} />
      <div className={styles.cornerBR} />
      <div className={styles.kanji} aria-hidden="true">雷</div>
      <div className={styles.top}>
        <div className={styles.avatar}>{initials}</div>
        <div className={styles.info}>
          <div className={styles.name}>{username}</div>
          <div className={styles.title}>{title}</div>
        </div>
        <div className={styles.rankSection}>
          <div className={styles.rankLabel}>RANG</div>
          <div className={styles.rankVal}>{rank}</div>
        </div>
      </div>
      <div className={styles.stats}>
        <div className={styles.stat}><div className={styles.statVal}>{gamesPlayed}</div><div className={styles.statLabel}>PARTIES</div></div>
        <div className={styles.stat}><div className={styles.statVal}>{winrate}%</div><div className={styles.statLabel}>WINRATE</div></div>
        <div className={styles.stat}><div className={styles.statVal}>{streak}</div><div className={styles.statLabel}>STREAK</div></div>
        <div className={styles.stat}><div className={styles.statVal}>{elo}</div><div className={styles.statLabel}>ELO</div></div>
      </div>
      <div className={styles.xpBar}>
        <div className={styles.xpLabel}>LV.{level}</div>
        <div className={styles.xpTrack}><div className={styles.xpFill} style={{ width: `${xpPercent}%` }} /></div>
        <div className={styles.xpText}>{xp} / {xpNext}</div>
      </div>
    </div>
  );
}
