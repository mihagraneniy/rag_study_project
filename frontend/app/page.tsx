"use client";

import { useState } from "react";
import Dossier from "./Dossier";
import Major, { type Mood } from "./Major";
import Testimony from "./Testimony";
import type { RAGAnswer } from "./types";

// Номер «дела» стабилен для одного и того же вопроса
function caseNumber(text: string): string {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 99991;
  return String(h).padStart(5, "0");
}

type Tab = "ask" | "testify";

export default function Home() {
  const [tab, setTab] = useState<Tab>("ask");
  const [testifyMood, setTestifyMood] = useState<Mood>("idle");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<RAGAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const askMood: Mood = loading
    ? "thinking"
    : error
      ? "shrug"
      : result
        ? result.grounded
          ? "found"
          : "shrug"
        : "idle";
  const mood = tab === "ask" ? askMood : testifyMood;

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!r.ok) throw new Error(`штаб ответил кодом ${r.status}`);
      setResult((await r.json()) as RAGAnswer);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="hero">
        <div className="hero__portrait">
          <Major mood={mood} />
        </div>
        <div className="hero__text">
          <h1>Товарищ Майор</h1>
          <p className="hero__motto">
            Знает всё, что есть в деле.
            <br />
            Чего нет в деле — того не было.
          </p>
        </div>
      </header>

      <nav className="tabs" aria-label="Разделы">
        <button
          type="button"
          className={`tabs__tab${tab === "ask" ? " tabs__tab--active" : ""}`}
          aria-current={tab === "ask" ? "page" : undefined}
          onClick={() => setTab("ask")}
        >
          Задать вопрос
        </button>
        <button
          type="button"
          className={`tabs__tab${tab === "testify" ? " tabs__tab--active" : ""}`}
          aria-current={tab === "testify" ? "page" : undefined}
          onClick={() => setTab("testify")}
        >
          Дать показания
        </button>
      </nav>

      {tab === "testify" ? (
        <Testimony onMood={setTestifyMood} />
      ) : (
        <>
      <form className="paper statement" onSubmit={ask}>
        <label htmlFor="q" className="hand">
          Изложите суть вопроса, гражданин:
        </label>
        <textarea
          id="q"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Например: какой у нас порядок оформления отпуска?"
          rows={3}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit();
          }}
        />
        <div className="statement__footer">
          <span className="hint">Ctrl+Enter — доложить без промедления</span>
          <button type="submit" disabled={loading || !question.trim()}>
            {loading ? "Листаю дело…" : "Доложить"}
          </button>
        </div>
      </form>

      {loading && <p className="status hand">Товарищ майор поднимает материалы…</p>}

      {error && (
        <p className="paper status status--error">
          <b>Связь со штабом потеряна:</b> {error}
        </p>
      )}

      {result && !loading && (
        <article className="folder">
          <div className="folder__tab hand">Дело № {caseNumber(result.question)}</div>
          <div className="folder__body">
            <span className={`stamp ${result.grounded ? "stamp--ok" : "stamp--no"}`}>
              {result.grounded ? "Подтверждено материалами" : "В деле не значится"}
            </span>
            <p className="folder__question">«{result.question}»</p>
            <Dossier key={result.question + result.answer.length} result={result} />
          </div>
        </article>
      )}
        </>
      )}

      <footer className="hand">Все вопросы фиксируются. Исключительно в учебных целях.</footer>
    </main>
  );
}
