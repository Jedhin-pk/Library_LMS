import axios from "axios";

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

const API_URL = "http://localhost:5028/api/catalog";

export const getAuthors = () => axios.get<Author[]>(`${API_URL}/authors`);
export const getPublishers = () => axios.get<Publisher[]>(`${API_URL}/publishers`);
