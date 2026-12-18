"use client";

import { useState } from "react";
import Markdown from "react-markdown";
import type { RAGAnswer, Source } from "./types";

// [1] в ответе модели -> ссылка на лист №1 материалов дела
const CITE_RE = /\[(\d{1,2})\](?!\()/g;
// [00:41:12] Спикер: реплика
const LINE_RE = /^\s*\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*([^:\n\]]{1,60}?)\s*:\s(.*)$/;

const CLAMP_CHARS = 320;
const CLAMP_LINES = 4;

function linkCitations(text: string, count: number): string {
  return text.replace(CITE_RE, (m, n: string) =>
    Number(n) >= 1 && Number(n) <= count ? `[\\[${n}\\]](#src-${n})` : m,
  );
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}.${m}.${y}` : iso;
}

function Transcript({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => {
        const m = LINE_RE.exec(line);
        return m ? (
          <div key={i} className="line">
            <time>{m[1]}</time> <b>{m[2]}:</b> {m[3]}
          </div>
        ) : (
          <div key={i} className="line">
            {line}
          </div>
        );
      })}
    </>
  );
}

function Sheet({
  n,
  s,
  open,
  flash,
  onToggle,
}: {
  n: number;
  s: Source;
  open: boolean;
  flash: boolean;
  onToggle: () => void;
}) {
  const long = s.text.length > CLAMP_CHARS || s.text.split("\n").length > CLAMP_LINES;
  const time =
    s.time_start && s.time_end && s.time_start !== s.time_end
      ? `${s.time_start}–${s.time_end}`
      : s.time_start;

  return (
    <li id={`src-${n}`} className={`sheet${flash ? " sheet--flash" : ""}`}>
      <div className="sheet__head">
        <span className="sheet__num">[{n}]</span>
        <div className="sheet__meta">
          <span className="sheet__title" title={s.source_name}>
            {s.meeting_title ?? s.source_name}
          </span>
          {s.meeting_date && <span>{formatDate(s.meeting_date)}</span>}
          {time && <span>{time}</span>}
          <span>лист {s.chunk_id}</span>
          <span>совпадение {Math.round(s.score * 100)}%</span>
        </div>
      </div>
      {s.speakers && s.speakers.length > 0 && (
        <div className="sheet__speakers">Участники: {s.speakers.join(", ")}</div>
      )}
      <div className={`sheet__text${long && !open ? " sheet__text--clamped" : ""}`}>
        <Transcript text={s.text} />
      </div>
      {long && (
        <button type="button" className="sheet__toggle" onClick={onToggle}>
          {open ? "Свернуть ▴" : "Развернуть ▾"}
        </button>
      )}
    </li>
  );
}

export default function Dossier({ result }: { result: RAGAnswer }) {
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [flash, setFlash] = useState<number | null>(null);

  function toggle(n: number) {
    setOpened((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }

  function goTo(n: number) {
    setOpened((prev) => new Set(prev).add(n));
    setFlash(n);
    requestAnimationFrame(() =>
      document.getElementById(`src-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
    window.setTimeout(() => setFlash((f) => (f === n ? null : f)), 1600);
  }

  return (
    <>
      <div className="folder__answer">
        <Markdown
          components={{
            a: ({ href, children }) => {
              const n = href?.startsWith("#src-") ? Number(href.slice(5)) : 0;
              return n ? (
                <a
                  href={href}
                  className="cite"
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(n);
                  }}
                >
                  {children}
                </a>
              ) : (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              );
            },
          }}
        >
          {linkCitations(result.answer, result.sources.length)}
        </Markdown>
      </div>

      {result.sources.length > 0 && (
        <>
          <h2 className="hand">Материалы дела</h2>
          <ol className="sheets">
            {result.sources.map((s, i) => (
              <Sheet
                key={`${s.document_id}-${s.chunk_id}`}
                n={i + 1}
                s={s}
                open={opened.has(i + 1)}
                flash={flash === i + 1}
                onToggle={() => toggle(i + 1)}
              />
            ))}
          </ol>
        </>
      )}
    </>
  );
}
