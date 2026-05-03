"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import styles from "./BottomNav.module.css";

const tabs = [
  { href: "/lobby", label: "ARENE", icon: "bolt" },
  { href: "/leaderboard", label: "RANG", icon: "podium" },
  { href: "/shop", label: "SHOP", icon: "coin" },
  { href: "/profile", label: "PROFIL", icon: "user" },
];

function Icon({ name }: { name: string }) {
  switch (name) {
    case "bolt":
      return <svg width="20" height="20" viewBox="0 0 80 160"><path d="M45 0L20 65H40L15 160L65 75H42L65 0Z" fill="currentColor"/></svg>;
    case "podium":
      return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 16V20H10V16M10 12V20H14V12M14 8V20H18V8" strokeLinecap="square"/></svg>;
    case "coin":
      return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="9"/><path d="M12 7V17M9 10H15M9 14H14" strokeLinecap="square"/></svg>;
    case "user":
      return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="8" r="4"/><path d="M4 20C4 16 8 14 12 14S20 16 20 20" strokeLinecap="square"/></svg>;
    default:
      return null;
  }
}

export default function BottomNav() {
  const pathname = usePathname();

  // Hide during game flow
  if (pathname.startsWith("/room/") || pathname.startsWith("/game/") || pathname.startsWith("/results/")) {
    return null;
  }

  return (
    <nav className={styles.nav}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`${styles.tab} ${pathname === tab.href ? styles.active : ""}`}
        >
          <Icon name={tab.icon} />
          <span className={styles.label}>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
