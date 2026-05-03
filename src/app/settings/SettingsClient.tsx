"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import TopNav from "@/components/TopNav";
import styles from "./settings.module.css";

export default function SettingsClient({ profile }: { profile: any }) {
  const [username, setUsername] = useState(profile?.username || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function handleSave() {
    if (username.length < 3 || username.length > 20) {
      setMessage("Le pseudo doit faire entre 3 et 20 caracteres");
      return;
    }
    setSaving(true); setMessage("");
    const { error } = await supabase.from("users").update({ username }).eq("id", profile.id);
    if (error) setMessage(error.message);
    else setMessage("Pseudo mis a jour !");
    setSaving(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <div className={styles.page}>
      <TopNav coins={profile?.coins} username={profile?.username} />
      <div className={styles.content}>
        <div className={styles.title}>PARAMETRES</div>
        <div className={styles.line} />

        <div className={styles.section}>
          <div className={styles.sectionTitle}>PSEUDO</div>
          <div className={styles.inputRow}>
            <input className={styles.input} type="text" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={20} />
            <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>{saving ? "..." : "SAUVER"}</button>
          </div>
          {message && <div className={styles.message}>{message}</div>}
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>AVATAR</div>
          <div className={styles.avatarGrid}>
            {["NF", "LF", "GK", "ZR", "TK", "SG"].map((a) => (
              <div key={a} className={styles.avatarOption}>{a}</div>
            ))}
          </div>
          <div className={styles.hint}>Plus d'avatars disponibles dans la boutique</div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>COMPTE</div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>EMAIL</span>
            <span className={styles.infoVal}>{profile?.email}</span>
          </div>
          <div className={styles.infoRow}>
            <span className={styles.infoLabel}>ID</span>
            <span className={styles.infoVal} style={{ fontFamily: "monospace", fontSize: 11 }}>{profile?.id?.slice(0, 12)}...</span>
          </div>
        </div>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5V3H9M16 17L21 12L16 7M21 12H9" strokeLinecap="square"/></svg>
          DECONNEXION
        </button>

        <div className={styles.version}>Raijin Games v1.0.0</div>
      </div>
    </div>
  );
}
