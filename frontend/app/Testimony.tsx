"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Mood } from "./Major";
import type { DocumentInfo, UploadResult } from "./types";

const ACCEPT = [".txt", ".md"];
const MAX_FILE = 2 * 1024 * 1024; // 2 МБ на файл
const MAX_TOTAL = 10 * 1024 * 1024; // 10 МБ за раз

type Picked = { file: File; problem: string | null };

function sizeLabel(bytes: number): string {
  return bytes < 1024 ? `${bytes} Б` : `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} КБ`;
}

function check(file: File): string | null {
  const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (!ACCEPT.includes(ext)) return "принимаются только .txt и .md";
  if (file.size === 0) return "пустой файл";
  if (file.size > MAX_FILE) return "больше 2 МБ";
  return null;
}

// Ответ API, когда эндпоинта ещё нет
const NOT_READY = new Set([404, 405, 501]);

export default function Testimony({ onMood }: { onMood: (m: Mood) => void }) {
  const [picked, setPicked] = useState<Picked[]>([]);
  const [dragging, setDragging] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [materials, setMaterials] = useState<DocumentInfo[] | null>(null);
  const [materialsNote, setMaterialsNote] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const loadMaterials = useCallback(async () => {
    try {
      const r = await fetch("/api/documents");
      if (NOT_READY.has(r.status)) {
        setMaterials(null);
        setMaterialsNote("Опись дела пока не ведётся: GET /documents ещё не реализован.");
        return;
      }
      if (!r.ok) throw new Error(`код ${r.status}`);
      setMaterials((await r.json()) as DocumentInfo[]);
      setMaterialsNote(null);
    } catch (err) {
      setMaterials(null);
      setMaterialsNote(`Опись недоступна: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, []);

  useEffect(() => {
    void loadMaterials();
  }, [loadMaterials]);

  function add(files: FileList | File[]) {
    // FileList «живой»: после очистки input он опустеет, поэтому копируем сразу
    const list = Array.from(files);
    setResult(null);
    setError(null);
    setPicked((prev) => {
      const names = new Set(prev.map((p) => p.file.name));
      const fresh = list
        .filter((f) => !names.has(f.name))
        .map((file) => ({ file, problem: check(file) }));
      return [...prev, ...fresh];
    });
  }

  const ok = picked.filter((p) => !p.problem);
  const total = ok.reduce((s, p) => s + p.file.size, 0);
  const tooBig = total > MAX_TOTAL;

  async function submit() {
    setSending(true);
    setError(null);
    setResult(null);
    onMood("thinking");
    try {
      const form = new FormData();
      for (const p of ok) form.append("files", p.file, p.file.name);
      const r = await fetch("/api/documents", { method: "POST", body: form });
      if (NOT_READY.has(r.status)) {
        throw new Error("канцелярия пока не принимает показания: POST /documents ещё не реализован");
      }
      if (!r.ok) {
        const body = await r.json().catch(() => null);
        throw new Error(body?.detail ? String(body.detail) : `штаб ответил кодом ${r.status}`);
      }
      const res = (await r.json()) as UploadResult;
      setResult(res);
      setPicked([]);
      onMood(res.accepted.length > 0 ? "found" : "shrug");
      void loadMaterials();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      onMood("shrug");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <section className="paper protocol">
        <h2 className="protocol__title">Протокол приёма показаний</h2>
        <p className="hand protocol__lead">
          Приобщите к делу документы — товарищ майор их изучит и будет на них ссылаться.
        </p>

        <button
          type="button"
          className={`dropzone${dragging ? " dropzone--over" : ""}`}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            add(e.dataTransfer.files);
          }}
        >
          <span className="dropzone__title">Перетащите материалы сюда</span>
          <span className="dropzone__hint">
            или нажмите, чтобы выбрать · .txt и .md до 2 МБ · стенограммы: ГГГГ-ММ-ДД_название.txt
          </span>
        </button>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT.join(",")}
          hidden
          onChange={(e) => {
            if (e.target.files) add(e.target.files);
            e.target.value = "";
          }}
        />

        {picked.length > 0 && (
          <ul className="evidence">
            {picked.map((p) => (
              <li key={p.file.name} className={p.problem ? "evidence__item--bad" : undefined}>
                <span className="evidence__name">{p.file.name}</span>
                <span className="evidence__size">{sizeLabel(p.file.size)}</span>
                {p.problem && <span className="evidence__problem">{p.problem}</span>}
                <button
                  type="button"
                  className="evidence__remove"
                  aria-label={`Убрать ${p.file.name}`}
                  onClick={() => setPicked((prev) => prev.filter((x) => x !== p))}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="statement__footer">
          <span className="hint">
            {ok.length > 0
              ? `К приобщению: ${ok.length} · ${sizeLabel(total)}${tooBig ? " — больше 10 МБ за раз" : ""}`
              : "Материалы не выбраны"}
          </span>
          <button type="button" onClick={submit} disabled={sending || ok.length === 0 || tooBig}>
            {sending ? "Подшиваю…" : "Приобщить к делу"}
          </button>
        </div>
      </section>

      {sending && <p className="status hand">Товарищ майор подшивает материалы…</p>}

      {error && (
        <p className="paper status status--error">
          <b>Показания не приняты:</b> {error}
        </p>
      )}

      {result && (
        <article className="folder">
          <div className="folder__tab hand">Акт приёма</div>
          <div className="folder__body">
            <span className={`stamp ${result.accepted.length ? "stamp--ok" : "stamp--no"}`}>
              {result.accepted.length ? "Приобщено к делу" : "Отказано"}
            </span>
            <ol className="sheets receipt">
              {result.accepted.map((d) => (
                <li key={d.document_id} className="sheet">
                  <div className="sheet__meta">
                    <span className="sheet__title">{d.source_name}</span>
                    <span>{d.length.toLocaleString("ru-RU")} знаков</span>
                    <span className="receipt__ok">принято</span>
                  </div>
                </li>
              ))}
              {result.rejected.map((d) => (
                <li key={d.source_name} className="sheet">
                  <div className="sheet__meta">
                    <span className="sheet__title">{d.source_name}</span>
                    <span className="receipt__no">отказано: {d.reason}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </article>
      )}

      <section className="inventory">
        <h2 className="hand">Опись материалов дела</h2>
        {materialsNote && <p className="inventory__note hand">{materialsNote}</p>}
        {materials && materials.length === 0 && (
          <p className="inventory__note hand">Дело пока пустое.</p>
        )}
        {materials && materials.length > 0 && (
          <ol className="inventory__list">
            {materials.map((d) => (
              <li key={d.document_id}>
                <span className="inventory__name">{d.source_name}</span>
                <span className="inventory__len">{d.length.toLocaleString("ru-RU")} зн.</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
