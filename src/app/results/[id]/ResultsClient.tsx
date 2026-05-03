"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSocket, disconnectSocket } from "@/lib/socket";
import styles from "./results.module.css";

interface Ranking { userId: string; username: string; score: number; rank: number; }

export default function ResultsClient({ sessionId, userId, token }: { sessionId: string; userId: string; token: string }) {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const router = useRouter();

  useEffect(() => {
    // Primary source: rankings stashed by GameClient before navigation
    try {
      const stashed = sessionStorage.getItem(`results:${sessionId}`);
      if (stashed) setRankings(JSON.parse(stashed));
    } catch {}

    // Fallback: listen in case the event arrives after mount (e.g. reconnect)
    try {
      const socket = getSocket(token);
      socket.on("game:results", (data: { rankings: Ranking[] }) => setRankings(data.rankings));
      return () => { socket.off("game:results"); };
    } catch {}
  }, [token, sessionId]);

  const myRank = rankings.find((r) => r.userId === userId);
  const podium = rankings.slice(0, 3);

  return (
    <div className={styles.page}>
      <div className={styles.kanji} aria-hidden="true">雷</div>
      <div className={styles.header}>
        <div className={styles.title}>RESULTATS</div>
        <div className={styles.line} />
      </div>

      {myRank && (
        <div className={styles.myResult}>
          <div className={styles.myRank}>#{myRank.rank}</div>
          <div className={styles.myScore}>{myRank.score} PTS</div>
        </div>
      )}

      <div className={styles.podium}>
        {podium.map((r, i) => (
          <div key={r.userId} className={`${styles.podiumItem} ${r.userId === userId ? styles.podiumMe : ""}`}>
            <div className={styles.podiumRank}>#{r.rank}</div>
            <div className={styles.podiumAvatar}>{(r.username || "??").slice(0, 2).toUpperCase()}</div>
            <div className={styles.podiumName}>{r.userId === userId ? "TOI" : r.username || "..."}</div>
            <div className={styles.podiumScore}>{r.score}</div>
          </div>
        ))}
      </div>

      <div className={styles.fullList}>
        {rankings.slice(3).map((r) => (
          <div key={r.userId} className={`${styles.listRow} ${r.userId === userId ? styles.listMe : ""}`}>
            <span className={styles.listRank}>#{r.rank}</span>
            <span className={styles.listName}>{r.userId === userId ? "TOI" : r.username || "..."}</span>
            <span className={styles.listScore}>{r.score}</span>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button className={styles.lobbyBtn} onClick={() => { disconnectSocket(); router.push("/lobby"); }}>RETOUR AU LOBBY</button>
      </div>
    </div>
  );
}
