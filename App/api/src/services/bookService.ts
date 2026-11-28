import apiClient from "./apiClient";

export type Book = {
  bookId: number;
  title: string;
  author: string | null;
  isbn: string | null;
  publisher: string | null;
  copiesAvailable: number | null;
  totalCopies: number;
  language: string;
  location: string;
  tenantId: number | null;
  active: number | null;
  createdById: number | null;
  createdDate: string | null;
  updatedById: number | null;
  updatedDate: string | null;
};

export type BookWrite = {
  title: string;
  author: string | null;
  isbn: string | null;
  publisher: string | null;
  totalCopies: number;
  language: string;
  location: string;
  tenantId: number | null;
  active: number;
};

const API_URL = "http://localhost:5028/api/books";

export const getBooks = () => apiClient.get<Book[]>(API_URL);
export const getBook = (id: number) => apiClient.get<Book>(`${API_URL}/${id}`);
export const createBook = (book: BookWrite) => apiClient.post<Book>(API_URL, book);
export const updateBook = (id: number, book: BookWrite) => apiClient.put<Book>(`${API_URL}/${id}`, book);
export const deleteBook = (id: number) => apiClient.delete(`${API_URL}/${id}`);
