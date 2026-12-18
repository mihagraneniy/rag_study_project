// Зеркало pydantic-схем из rag/schemas.py
export type Source = {
  document_id: string;
  source_name: string;
  chunk_id: number;
  text: string;
  score: number;
};

export type RAGAnswer = {
  question: string;
  answer: string;
  sources: Source[];
  grounded: boolean;
};
