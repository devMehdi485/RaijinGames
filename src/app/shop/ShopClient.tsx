"use client";
import { useState, useEffect } from "react";
import TopNav from "@/components/TopNav";
import { api } from "@/lib/api";
import styles from "./shop.module.css";

interface ShopItem { slug: string; label: string; description: string; item_type: string; price: number; original_price?: number; image_url?: string; }
interface Wallet { balance: number; total_earned: number; total_spent: number; }

export default function ShopClient({ userId, token }: { userId: string; token: string }) {
  const [items, setItems] = useState<ShopItem[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [buying, setBuying] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    api<ShopItem[]>("/api/shop").then(setItems).catch(() => {});
    api<Wallet>("/api/wallet", { token }).then(setWallet).catch(() => {});
  }, [token]);

  async function handleBuy(slug: string, price: number) {
    if (!wallet || wallet.balance < price) { setMessage("Pas assez de coins"); return; }
    setBuying(slug); setMessage("");
    try {
      await api("/api/shop/purchase", { method: "POST", token, body: JSON.stringify({ slug }) });
      setWallet((w) => w ? { ...w, balance: w.balance - price } : w);
      setMessage("Achat reussi !");
    } catch (e: any) { setMessage(e.message); }
    finally { setBuying(null); }
  }

  const types = ["all", ...new Set(items.map((i) => i.item_type))];
  const filtered = filter === "all" ? items : items.filter((i) => i.item_type === filter);

  const typeLabels: Record<string, string> = {
    all: "TOUT", avatar: "AVATARS", profile_border: "BORDURES", name_color: "COULEURS", badge: "BADGES", title: "TITRES",
  };

  return (
    <div className={styles.page}>
      <TopNav coins={wallet?.balance ?? 0} username="" />
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.title}>BOUTIQUE</div>
          <div className={styles.balance}>
            <svg width="12" height="16" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="currentColor"/></svg>
            {wallet?.balance ?? 0} coins
          </div>
        </div>

        <div className={styles.filters}>
          {types.map((t) => (
            <button key={t} className={`${styles.filterBtn} ${filter === t ? styles.filterActive : ""}`} onClick={() => setFilter(t)}>
              {typeLabels[t] || t.toUpperCase()}
            </button>
          ))}
        </div>

        {message && <div className={styles.message}>{message}</div>}

        <div className={styles.grid}>
          {filtered.map((item) => (
            <div key={item.slug} className={styles.card}>
              <div className={styles.cardType}>{typeLabels[item.item_type] || item.item_type}</div>
              <div className={styles.cardName}>{item.label}</div>
              <div className={styles.cardDesc}>{item.description}</div>
              <div className={styles.cardBottom}>
                <div className={styles.cardPrice}>
                  <svg width="10" height="14" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="currentColor"/></svg>
                  {item.price}
                </div>
                <button className={styles.buyBtn} onClick={() => handleBuy(item.slug, item.price)} disabled={buying === item.slug || (wallet?.balance ?? 0) < item.price}>
                  {buying === item.slug ? "..." : "ACHETER"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && <div className={styles.empty}>Aucun article disponible</div>}
      </div>
    </div>
  );
}
