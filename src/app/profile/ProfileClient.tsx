"use client";
import { useState, useEffect } from "react";
import TopNav from "@/components/TopNav";
import PlayerCard from "@/components/PlayerCard";
import { api } from "@/lib/api";
import styles from "./profile.module.css";

export default function ProfileClient({ userId, token }: { userId: string; token: string }) {
  const [profile, setProfile] = useState<any>(null);
  const [titles, setTitles] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [tab, setTab] = useState<"titles" | "badges" | "achievements">("achievements");

  useEffect(() => {
    api(`/api/profile/${userId}`, { token }).then(setProfile).catch(() => {});
    api("/api/titles/me", { token }).then(setTitles).catch(() => {});
    api("/api/badges/me", { token }).then(setBadges).catch(() => {});
    api("/api/achievements/me", { token }).then(setAchievements).catch(() => {});
  }, [userId, token]);

  if (!profile) return <div className={styles.page}><TopNav /><div className={styles.loading}>Chargement...</div></div>;

  const winrate = profile.games_played > 0 ? Math.round((profile.games_won / profile.games_played) * 100) : 0;

  return (
    <div className={styles.page}>
      <TopNav coins={profile.coins} username={profile.username} />
      <div className={styles.content}>
        <PlayerCard username={profile.username} title={profile.equipped_title?.label} rank={profile.current_rank?.label} elo={profile.elo} gamesPlayed={profile.games_played} winrate={winrate} streak={profile.current_streak} level={profile.level} xp={profile.xp} xpNext={500} />

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === "achievements" ? styles.tabActive : ""}`} onClick={() => setTab("achievements")}>SUCCES</button>
          <button className={`${styles.tab} ${tab === "titles" ? styles.tabActive : ""}`} onClick={() => setTab("titles")}>TITRES</button>
          <button className={`${styles.tab} ${tab === "badges" ? styles.tabActive : ""}`} onClick={() => setTab("badges")}>BADGES</button>
        </div>

        {tab === "achievements" && (
          <div className={styles.list}>
            {achievements.length === 0 && <div className={styles.empty}>Aucun succes pour le moment</div>}
            {achievements.map((a: any) => (
              <div key={a.id} className={`${styles.item} ${a.is_completed ? styles.itemDone : ""}`}>
                <div className={styles.itemTitle}>{a.achievement?.label}</div>
                <div className={styles.itemDesc}>{a.achievement?.description}</div>
                <div className={styles.itemProgress}>{a.progress}/{a.target}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "titles" && (
          <div className={styles.list}>
            {titles.length === 0 && <div className={styles.empty}>Aucun titre debloque</div>}
            {titles.map((t: any) => (
              <div key={t.id} className={styles.item}>
                <div className={styles.itemTitle}>{t.title?.label}</div>
                <div className={styles.itemDesc}>{t.title?.description}</div>
                <div className={styles.itemBadgeRarity}>{t.title?.rarity}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "badges" && (
          <div className={styles.list}>
            {badges.length === 0 && <div className={styles.empty}>Aucun badge obtenu</div>}
            {badges.map((b: any) => (
              <div key={b.id} className={styles.item}>
                <div className={styles.itemTitle}>{b.badge?.label}</div>
                <div className={styles.itemDesc}>{b.badge?.description}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
