"use client";
import { useState, useEffect } from "react";
import TopNav from "@/components/TopNav";
import { api } from "@/lib/api";
import styles from "./leaderboard.module.css";

interface Entry { id: string; username: string; avatar_url: string; total_score?: number; elo?: number; level?: number; xp?: number; equipped_title?: { label: string }; current_rank?: { slug: string; label: string }; }

export default function LeaderboardClient({ userId, token }: { userId: string; token: string }) {
  const [tab, setTab] = useState<"score" | "ranked" | "level">("score");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api<Entry[]>(`/api/leaderboard/${tab}`).then(setEntries).catch(() => {}).finally(() => setLoading(false));
  }, [tab]);

  function getValue(e: Entry): string | number {
    if (tab === "score") return e.total_score ?? 0;
    if (tab === "ranked") return e.elo ?? 0;
    return `Niv. ${e.level ?? 1}`;
  }

  function getSub(e: Entry): string {
    if (tab === "ranked" && e.current_rank) return e.current_rank.label;
    if (e.equipped_title) return e.equipped_title.label;
    return "";
  }

  return (
    <div className={styles.page}>
      <TopNav />
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.title}>CLASSEMENT</div>
          <div className={styles.line} />
        </div>

        <div className={styles.tabs}>
          <button className={`${styles.tab} ${tab === "score" ? styles.tabActive : ""}`} onClick={() => setTab("score")}>SCORE</button>
          <button className={`${styles.tab} ${tab === "ranked" ? styles.tabActive : ""}`} onClick={() => setTab("ranked")}>ELO</button>
          <button className={`${styles.tab} ${tab === "level" ? styles.tabActive : ""}`} onClick={() => setTab("level")}>NIVEAU</button>
        </div>

        {loading ? (
          <div className={styles.loading}>Chargement...</div>
        ) : entries.length === 0 ? (
          <div className={styles.empty}>Aucun joueur pour le moment</div>
        ) : (
          <div className={styles.list}>
            {entries.map((e, i) => {
              const rank = i + 1;
              const isMe = e.id === userId;
              return (
                <div key={e.id} className={`${styles.row} ${isMe ? styles.rowMe : ""} ${rank <= 3 ? styles.rowTop : ""}`}>
                  <div className={styles.rank}>
                    {rank <= 3 ? (
                      <div className={styles.rankBadge}>{rank}</div>
                    ) : (
                      <span>{rank}</span>
                    )}
                  </div>
                  <div className={styles.avatar}>{(e.username || "??").slice(0, 2).toUpperCase()}</div>
                  <div className={styles.info}>
                    <div className={styles.name}>{isMe ? "TOI" : e.username}</div>
                    {getSub(e) && <div className={styles.sub}>{getSub(e)}</div>}
                  </div>
                  <div className={styles.value}>{getValue(e)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
