import axios from "axios";

export type Book = {
  bookId: number;
  title: string;
  authorId: number;
  author: {
    authorId: number;
    firstName: string | null;
    lastName: string | null;
    biography: string | null;
  } | null;
  isbn: string | null;
  publisherId: number;
  publisher: {
    publisherId: number;
    name: string | null;
    address: string | null;
  } | null;
  copiesAvailable: number | null;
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
  authorId: number;
  isbn: string | null;
  publisherId: number;
  copiesAvailable: number | null;
  language: string;
  location: string;
  tenantId: number | null;
  active: number;
};

const API_URL = "http://localhost:5028/api/books";

export const getBooks = () => axios.get<Book[]>(API_URL);
export const getBook = (id: number) => axios.get<Book>(`${API_URL}/${id}`);
export const createBook = (book: BookWrite) => axios.post<Book>(API_URL, book);
export const updateBook = (id: number, book: BookWrite) => axios.put<Book>(`${API_URL}/${id}`, book);
export const deleteBook = (id: number) => axios.delete(`${API_URL}/${id}`);
