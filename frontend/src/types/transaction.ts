// AI use: I built this file with help from ChatGPT, Gemini, DeepSeek.
// Throughout development, I asked AI how to approach and implement these features,
// and used its explanations and example code while writing this file.

export type Transaction = {
  id?: string;
  date: string;
  description: string;
  amount: number;
  notes?: string | null;

  createdAt?: string;
  updatedAt?: string;

  sourceBank?: string | null;
  parserVersion?: number | null;
  lowConfidence: boolean;
  sourceRowHash?: string | null;
};

export type CreateTransactionRequest = {
  description: string;
  date: string;
  amount: number;
};

export type UpdateTransactionRequest = {
  id: string;
  description: string;
};

export type TransactionQueryParameters = {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: "date" | "description" | "amount";
  sortDir?: "asc" | "desc";
};

export type PagedResult<T> = {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type ImportTransactionsResult = {
  requiresConfirmation: boolean;
  message: string;
  duplicates: DuplicateTransaction[];
  importedCount: number;
  skippedCount: number;
  totalCount: number;
};

export type DuplicateTransaction = {
  index: number;
  transaction: Transaction;
  reason: string;
};

export type UploadTransactionsRequest = {
  file: File;
  confirmImport?: boolean;
  excludedIndexes?: number[];
};
