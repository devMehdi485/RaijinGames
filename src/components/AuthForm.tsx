"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import styles from "./AuthForm.module.css";

export default function AuthForm() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (tab === "register") {
        if (username.length < 3 || username.length > 20) {
          setError("Le pseudo doit faire entre 3 et 20 caracteres");
          setLoading(false);
          return;
        }

        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          setLoading(false);
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setError(signInError.message);
          setLoading(false);
          return;
        }
      }

      router.push("/lobby");
    } catch {
      setError("Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <div className={styles.card}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${tab === "login" ? styles.tabActive : ""}`}
          onClick={() => { setTab("login"); setError(""); }}
        >
          CONNEXION
        </button>
        <button
          className={`${styles.tab} ${tab === "register" ? styles.tabActive : ""}`}
          onClick={() => { setTab("register"); setError(""); }}
        >
          INSCRIPTION
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {tab === "register" && (
          <div className={styles.field}>
            <label>PSEUDO</label>
            <input
              type="text"
              placeholder="NarutoFan42"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={20}
            />
          </div>
        )}

        <div className={styles.field}>
          <label>EMAIL</label>
          <input
            type="email"
            placeholder="goku@capsulecorp.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className={styles.field}>
          <label>MOT DE PASSE</label>
          <input
            type="password"
            placeholder="--------"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" className={styles.submit} disabled={loading}>
          {loading
            ? "..."
            : tab === "login"
              ? "ENTRER DANS L'ARENE"
              : "CREER MON COMPTE"}
        </button>
      </form>

      <div className={styles.divider}>
        <span>ou</span>
      </div>

      <button className={styles.google} onClick={handleGoogle}>
        CONTINUER AVEC GOOGLE
      </button>
    </div>
  );
}
