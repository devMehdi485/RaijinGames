"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { getSocket } from "@/lib/socket";
import styles from "./game.module.css";

interface Question { id: string; prompt: string; imageUrl?: string; type: string; data: any; questionIndex: number; totalQuestions: number; }
interface ScoreEntry { userId: string; username: string; score: number; rank: number; }

export default function GameClient({ sessionId, userId, token }: { sessionId: string; userId: string; token: string }) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<{ isCorrect: boolean; correctAnswer: string; pointsEarned: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalTime, setTotalTime] = useState(15);
  const [textAnswer, setTextAnswer] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket(token);

    socket.on("game:question", (q: Question) => {
      setQuestion(q);
      setSelected(null);
      setResult(null);
      setTextAnswer("");
      setReviewing(false);
      setTimeLeft(15);
      setTotalTime(15);

      if (timerRef.current) clearInterval(timerRef.current);
      let t = 15;
      timerRef.current = setInterval(() => {
        t -= 0.1;
        if (t <= 0) { clearInterval(timerRef.current); t = 0; }
        setTimeLeft(Math.max(0, t));
      }, 100);
    });

    socket.on("game:answer-result", (r) => {
      if (r.userId === userId) setResult(r);
    });

    socket.on("game:scores-update", setScores);

    socket.on("game:question-review", (data) => {
      setReviewing(true);
      setResult((prev) => prev || { isCorrect: false, correctAnswer: data.correctAnswer, pointsEarned: 0 });
      if (timerRef.current) clearInterval(timerRef.current);
    });

    socket.on("game:results", (data) => {
      try { sessionStorage.setItem(`results:${sessionId}`, JSON.stringify(data.rankings)); } catch {}
      router.push(`/results/${sessionId}`);
    });

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      socket.off("game:question");
      socket.off("game:answer-result");
      socket.off("game:scores-update");
      socket.off("game:question-review");
      socket.off("game:results");
    };
  }, [token, userId, sessionId, router]);

  function submitAnswer(answer: string) {
    if (selected || result) return;
    setSelected(answer);
    const socket = getSocket(token);
    socket.emit("game:answer", { questionId: question?.id, answer });
  }

  const timerPercent = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;

  if (!question) {
    return <div className={styles.page}><div className={styles.waiting}><div className={styles.waitingText}>En attente de la question...</div></div></div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <div className={styles.questionNum}>{question.questionIndex + 1}/{question.totalQuestions}</div>
        <div className={styles.timerWrap}>
          <div className={styles.timerBar}><div className={styles.timerFill} style={{ width: `${timerPercent}%` }} /></div>
          <div className={styles.timerNum}>{Math.ceil(timeLeft)}</div>
        </div>
      </div>

      <div className={styles.questionArea}>
        {question.imageUrl && <div className={styles.questionImage}><img src={question.imageUrl} alt="" /></div>}
        <div className={styles.prompt}>{question.prompt}</div>
      </div>

      <div className={styles.answersArea}>
        {question.type === "mcq" && question.data.choices?.map((choice: string, i: number) => {
          let cls = styles.choiceBtn;
          if (selected === choice) cls += " " + styles.choiceSelected;
          if (result && choice === result.correctAnswer) cls += " " + styles.choiceCorrect;
          if (result && selected === choice && !result.isCorrect) cls += " " + styles.choiceWrong;
          return (
            <button key={i} className={cls} onClick={() => submitAnswer(choice)} disabled={!!selected}>
              <span className={styles.choiceLetter}>{String.fromCharCode(65 + i)}</span>
              {choice}
            </button>
          );
        })}

        {question.type === "true-false" && (
          <div className={styles.tfRow}>
            {["vrai", "faux"].map((v) => {
              let cls = styles.tfBtn;
              if (selected === v) cls += " " + styles.choiceSelected;
              if (result && v === result.correctAnswer) cls += " " + styles.choiceCorrect;
              if (result && selected === v && !result.isCorrect) cls += " " + styles.choiceWrong;
              return <button key={v} className={cls} onClick={() => submitAnswer(v)} disabled={!!selected}>{v.toUpperCase()}</button>;
            })}
          </div>
        )}

        {question.type === "quiz-image" && (
          <div className={styles.textInputRow}>
            <input className={styles.textInput} value={textAnswer} onChange={(e) => setTextAnswer(e.target.value)} placeholder="Ta reponse..." disabled={!!selected}
              onKeyDown={(e) => { if (e.key === "Enter" && textAnswer.trim()) submitAnswer(textAnswer.trim()); }} />
            <button className={styles.textSubmit} onClick={() => submitAnswer(textAnswer.trim())} disabled={!!selected || !textAnswer.trim()}>OK</button>
          </div>
        )}
      </div>

      {result && (
        <div className={`${styles.resultBanner} ${result.isCorrect ? styles.resultCorrect : styles.resultWrong}`}>
          <div className={styles.resultText}>{result.isCorrect ? "CORRECT !" : "FAUX !"}</div>
          <div className={styles.resultPoints}>+{result.pointsEarned} pts</div>
          {!result.isCorrect && <div className={styles.resultAnswer}>Reponse : {result.correctAnswer}</div>}
        </div>
      )}

      <div className={styles.scoreBar}>
        {scores.slice(0, 4).map((s, i) => (
          <div key={s.userId} className={`${styles.scoreItem} ${s.userId === userId ? styles.scoreMe : ""}`}>
            <span className={styles.scoreRank}>#{s.rank}</span>
            <span className={styles.scoreName}>{s.userId === userId ? "TOI" : s.username?.slice(0, 8) || "..."}</span>
            <span className={styles.scoreVal}>{s.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
