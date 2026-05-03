"use client";
import { useState, useEffect, useRef } from "react";
import type { Socket } from "socket.io-client";
import styles from "./Chat.module.css";

interface Message {
  id: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
}

interface ChatProps {
  socket: Socket | null;
  roomCode: string;
  currentUserId: string;
}

export default function Chat({ socket, roomCode, currentUserId }: ChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (msg: Message) => {
      setMessages((prev) => [...prev.slice(-50), msg]);
    };

    socket.on("chat:message", handleMessage);
    return () => { socket.off("chat:message", handleMessage); };
  }, [socket]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function send() {
    if (!input.trim() || !socket) return;
    socket.emit("chat:send", { roomCode, text: input.trim() });
    setInput("");
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className={styles.chat}>
      <div className={styles.header}>CHAT</div>
      <div className={styles.messages} ref={scrollRef}>
        {messages.length === 0 && (
          <div className={styles.empty}>Aucun message</div>
        )}
        {messages.map((msg) => (
          <div key={msg.id} className={`${styles.msg} ${msg.userId === currentUserId ? styles.mine : ""}`}>
            <span className={styles.author}>{msg.username}</span>
            <span className={styles.text}>{msg.text}</span>
          </div>
        ))}
      </div>
      <div className={styles.inputRow}>
        <input
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Message..."
          maxLength={200}
        />
        <button className={styles.sendBtn} onClick={send} disabled={!input.trim()}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M2 21L23 12L2 3V10L17 12L2 14V21Z"/></svg>
        </button>
      </div>
    </div>
  );
}
