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

// Загрузка документов: POST /documents (multipart, поле files) и GET /documents
export type DocumentInfo = {
  document_id: string;
  source_name: string;
  length: number; // символов после очистки
};

export type UploadResult = {
  accepted: DocumentInfo[];
  rejected: { source_name: string; reason: string }[];
};
