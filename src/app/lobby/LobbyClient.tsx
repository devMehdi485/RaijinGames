"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import TopNav from "@/components/TopNav";
import PlayerCard from "@/components/PlayerCard";
import { api } from "@/lib/api";
import styles from "./lobby.module.css";

interface Universe { id: string; name: string; slug: string; }
interface GameMode { slug: string; label: string; isActive: boolean; }

export default function LobbyClient({ profile, token }: { profile: any; token: string }) {
  const [view, setView] = useState<"main" | "create" | "join">("main");
  const [universes, setUniverses] = useState<Universe[]>([]);
  const [modes, setModes] = useState<GameMode[]>([]);
  const [selectedUniverse, setSelectedUniverse] = useState("");
  const [selectedMode, setSelectedMode] = useState("mcq");
  const [joinCode, setJoinCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    api<Universe[]>("/api/universes").then(setUniverses).catch(() => {});
    api<GameMode[]>("/api/game-modes").then((m) => {
      setModes(m.filter((x) => x.isActive));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (universes.length > 0 && !selectedUniverse) setSelectedUniverse(universes[0].id);
  }, [universes]);

  async function handleCreate() {
    setLoading(true); setError("");
    try {
      const room = await api("/api/rooms", {
        method: "POST",
        token,
        body: JSON.stringify({ universeId: selectedUniverse, settings: { maxPlayers: 8 } }),
      });
      router.push(`/room/${room.code}`);
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleJoin() {
    if (joinCode.length < 4) return;
    router.push(`/room/${joinCode.toUpperCase()}`);
  }

  const winrate = profile?.games_played > 0 ? Math.round((profile.games_won / profile.games_played) * 100) : 0;

  const modeIcons: Record<string, JSX.Element> = {
    mcq: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16"/><path d="M8 10H16M8 14H13"/></svg>,
    "true-false": <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12L10 17L19 7" strokeLinecap="square"/></svg>,
    "quiz-image": <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="12"/><circle cx="12" cy="10" r="3"/></svg>,
  };

  const modeDescs: Record<string, string> = {
    mcq: "4 choix, une seule bonne reponse",
    "true-false": "Vrai ou faux, pas de bluff",
    "quiz-image": "Identifie l'image, tape ta reponse",
  };

  return (
    <div className={styles.page}>
      <TopNav coins={profile?.coins || 0} username={profile?.username || ""} />
      <div className={styles.content}>

        {view === "main" && (
          <>
            <div className={styles.actions}>
              <button className={`${styles.actionBtn} ${styles.primary}`} onClick={() => setView("create")}>
                <div className={styles.actionCorner} />
                <svg className={styles.actionIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 2V22M2 12H22" strokeLinecap="square"/></svg>
                <div className={styles.actionTitle}>CREER</div>
                <div className={styles.actionDesc}>Cree ta salle et invite tes amis</div>
              </button>
              <button className={styles.actionBtn} onClick={() => setView("join")}>
                <div className={styles.actionCorner} />
                <svg className={styles.actionIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12H19M14 7L19 12L14 17" strokeLinecap="square"/></svg>
                <div className={styles.actionTitle}>REJOINDRE</div>
                <div className={styles.actionDesc}>Entre un code pour rejoindre</div>
              </button>
            </div>
            <div className={styles.divider}><span /><span /></div>
            <div className={styles.cardWrap}>
              <PlayerCard
                username={profile?.username || "Player"}
                title={profile?.equipped_title?.label || "Debutant"}
                rank={profile?.current_rank?.label || "Argent II"}
                elo={profile?.elo || 1000}
                gamesPlayed={profile?.games_played || 0}
                winrate={winrate}
                streak={profile?.current_streak || 0}
                level={profile?.level || 1}
                xp={profile?.xp || 0}
                xpNext={500}
              />
            </div>
          </>
        )}

        {view === "create" && (
          <div className={styles.createView}>
            <div className={styles.sectionTitle}>CHOISIS TON UNIVERS</div>
            <div className={styles.universeScroll}>
              {universes.map((u) => (
                <button key={u.id} className={`${styles.uni} ${selectedUniverse === u.id ? styles.uniSelected : ""}`} onClick={() => setSelectedUniverse(u.id)}>
                  <div className={styles.uniName}>{u.name}</div>
                </button>
              ))}
            </div>
            <div className={styles.sectionTitle}>MODE DE JEU</div>
            <div className={styles.modeGrid}>
              {modes.map((m) => (
                <button key={m.slug} className={`${styles.mode} ${selectedMode === m.slug ? styles.modeSelected : ""}`} onClick={() => setSelectedMode(m.slug)}>
                  <div className={styles.modeIcon}>{modeIcons[m.slug]}</div>
                  <div className={styles.modeName}>{m.label.toUpperCase()}</div>
                  <div className={styles.modeDesc}>{modeDescs[m.slug]}</div>
                </button>
              ))}
            </div>
            {error && <p className={styles.error}>{error}</p>}
            <button className={styles.createBtn} onClick={handleCreate} disabled={loading}>{loading ? "..." : "CREER LA SALLE"}</button>
            <button className={styles.backBtn} onClick={() => setView("main")}>RETOUR</button>
          </div>
        )}

        {view === "join" && (
          <div className={styles.joinView}>
            <div className={styles.sectionTitle}>CODE DE LA SALLE</div>
            <div className={styles.joinRow}>
              <input className={styles.joinInput} type="text" maxLength={6} placeholder="K7X2MP" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} />
              <button className={styles.joinBtn} onClick={handleJoin} disabled={joinCode.length < 4}>GO</button>
            </div>
            <p className={styles.joinHint}>Demande le code a l'hote de la salle</p>
            <button className={styles.backBtn} onClick={() => setView("main")}>RETOUR</button>
          </div>
        )}
      </div>
    </div>
  );
}
