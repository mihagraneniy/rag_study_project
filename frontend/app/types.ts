// Зеркало pydantic-схем из rag/schemas.py
export type Source = {
  document_id: string;
  source_name: string;
  chunk_id: number;
  text: string;
  score: number;
  // стенограммы встреч; у обычных документов пусто
  meeting_title?: string | null;
  meeting_date?: string | null; // ГГГГ-ММ-ДД
  time_start?: string | null;
  time_end?: string | null;
  speakers?: string[];
};

export type RAGAnswer = {
  question: string;
  answer: string;
  sources: Source[];
  grounded: boolean;
};
