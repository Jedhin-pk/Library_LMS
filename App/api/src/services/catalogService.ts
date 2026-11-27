import apiClient from "./apiClient";

export type Author = {
  authorId: number;
  firstName: string | null;
  lastName: string | null;
  biography: string | null;
  tenantId: number | null;
  active: number | null;
  createdDate: string | null;
  updatedDate: string | null;
};

export type Publisher = {
  publisherId: number;
  name: string | null;
  address: string | null;
  tenantId: number | null;
  active: number | null;
  createdDate: string | null;
  updatedDate: string | null;
};

export type AuthorWrite = Pick<Author, "firstName" | "lastName" | "biography" | "tenantId" | "active">;
export type PublisherWrite = Pick<Publisher, "name" | "address" | "tenantId" | "active">;

const API_URL = "http://localhost:5028/api/catalog";

export const getAuthors = () => apiClient.get<Author[]>(`${API_URL}/authors`);
export const getPublishers = () => apiClient.get<Publisher[]>(`${API_URL}/publishers`);
export const createAuthor = (author: AuthorWrite) => apiClient.post<Author>(`${API_URL}/authors`, author);
export const updateAuthor = (id: number, author: AuthorWrite) => apiClient.put<Author>(`${API_URL}/authors/${id}`, author);
export const deleteAuthor = (id: number) => apiClient.delete(`${API_URL}/authors/${id}`);
export const createPublisher = (publisher: PublisherWrite) => apiClient.post<Publisher>(`${API_URL}/publishers`, publisher);
export const updatePublisher = (id: number, publisher: PublisherWrite) => apiClient.put<Publisher>(`${API_URL}/publishers/${id}`, publisher);
export const deletePublisher = (id: number) => apiClient.delete(`${API_URL}/publishers/${id}`);
