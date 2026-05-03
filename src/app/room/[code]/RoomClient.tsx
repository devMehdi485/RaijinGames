"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { api } from "@/lib/api";
import Chat from "@/components/Chat";
import type { Socket } from "socket.io-client";
import styles from "./room.module.css";

interface Player { userId: string; username: string; avatarUrl: string; isReady?: boolean; }
interface RoomData { id: string; code: string; host_id: string; universe: { name: string }; status: string; max_players: number; room_players: Array<{ user: Player }>; }

export default function RoomClient({ code, userId, token }: { code: string; userId: string; token: string }) {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    api<RoomData>(`/api/rooms/${code}`, { token }).then((data) => {
      setRoom(data);
      setPlayers(data.room_players.map((rp: any) => ({ userId: rp.user.id, username: rp.user.username, avatarUrl: rp.user.avatar_url })));
    }).catch(() => setError("Salle introuvable"));
  }, [code, token]);

  useEffect(() => {
    const s = getSocket(token);
    setSocket(s);

    s.emit("room:join", { code }, (res: { ok: boolean; error?: string; players?: Player[] }) => {
      if (!res.ok) {
        setError(res.error || "Impossible de rejoindre");
        return;
      }
      if (res.players) setPlayers(res.players);
    });

    s.on("room:player-joined", (p: Player) => {
      setPlayers((prev) => prev.some((x) => x.userId === p.userId) ? prev : [...prev, p]);
    });

    s.on("room:player-left", ({ userId: uid }) => {
      setPlayers((prev) => prev.filter((p) => p.userId !== uid));
    });

    s.on("game:countdown", ({ seconds }) => setCountdown(seconds));

    s.on("game:started", ({ sessionId }) => {
      router.push(`/game/${sessionId}`);
    });

    return () => {
      s.off("room:player-joined");
      s.off("room:player-left");
      s.off("game:countdown");
      s.off("game:started");
    };
  }, [token, code, router]);

  const isHost = room?.host_id === userId;
  const maxSlots = room?.max_players || 8;
  const emptySlots = Math.max(0, maxSlots - players.length);

  async function handleStart() {
    if (!socket || !isHost) return;
    setStarting(true);
    socket.emit("game:start", { mode: "mcq" }, (res: { ok: boolean; error?: string }) => {
      if (!res.ok) { setError(res.error || "Erreur"); setStarting(false); }
    });
  }

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleLeave() {
    if (socket) {
      socket.emit("room:leave");
      disconnectSocket();
    }
    router.push("/lobby");
  }

  if (error && !room) {
    return (
      <div className={styles.page}>
        <div className={styles.errorFull}>
          <div className={styles.errorTitle}>ERREUR</div>
          <p>{error}</p>
          <button className={styles.backBtn} onClick={() => router.push("/lobby")}>RETOUR AU LOBBY</button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <button className={styles.leaveBtn} onClick={handleLeave}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M10 7L5 12L10 17" strokeLinecap="square"/></svg>
          QUITTER
        </button>
        <div className={styles.roomCode} onClick={handleCopy}>
          <svg width="12" height="16" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="currentColor"/></svg>
          {code}
          {copied && <span className={styles.copiedTag}>COPIE</span>}
        </div>
      </nav>

      {countdown !== null && (
        <div className={styles.countdownOverlay}>
          <div className={styles.countdownNum}>{countdown}</div>
        </div>
      )}

      {error && (
        <div style={{ position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)", background: "#c00", color: "#fff", padding: "8px 16px", fontFamily: "monospace", zIndex: 100, cursor: "pointer" }} onClick={() => setError("")}>
          {error}
        </div>
      )}

      <div className={styles.layout}>
        <div className={styles.leftCol}>
          <div className={styles.sectionTitle}>JOUEURS {players.length}/{maxSlots}</div>
          <div className={styles.playerList}>
            {players.map((p) => (
              <div key={p.userId} className={styles.playerRow}>
                <div className={styles.playerAvatar}>{p.username.slice(0, 2).toUpperCase()}</div>
                <div className={styles.playerName}>
                  {p.username}
                  {p.userId === room?.host_id && <span className={styles.hostBadge}>HOTE</span>}
                </div>
              </div>
            ))}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <div key={`empty-${i}`} className={styles.emptySlot}>
                <div className={styles.emptyAvatar} />
                <div className={styles.emptyText}>EN ATTENTE</div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.rightCol}>
          <div className={styles.roomInfo}>
            <div className={styles.infoLabel}>UNIVERS</div>
            <div className={styles.infoVal}>{room?.universe?.name || "..."}</div>
          </div>

          <Chat socket={socket} roomCode={code} currentUserId={userId} />
        </div>
      </div>

      <div className={styles.bottomBar}>
        <button className={styles.inviteBtn} onClick={handleCopy}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 007 0l4-4a5 5 0 00-7-7l-2 2"/><path d="M14 11a5 5 0 00-7 0l-4 4a5 5 0 007 7l2-2"/></svg>
          {copied ? "CODE COPIE !" : "INVITER"}
        </button>
        {isHost ? (
          <button className={styles.startBtn} onClick={handleStart} disabled={starting || players.length < 1}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4L20 12L6 20V4Z"/></svg>
            {starting ? "..." : "DEMARRER"}
          </button>
        ) : (
          <div className={styles.waitingHost}>En attente de l'hote...</div>
        )}
      </div>
    </div>
  );
}
