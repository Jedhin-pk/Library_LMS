import axios from "axios";

export type CirculationRecord = {
  circulationRecordId: number;
  bookId: number;
  bookTitle: string | null;
  userId: number;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  checkedOutAt: string;
  dueAt: string;
  returnedAt: string | null;
  tenantId: number | null;
  active: number | null;
};

const API_URL = "http://localhost:5028/api/circulation";

export const getCirculationRecords = () => axios.get<CirculationRecord[]>(API_URL);
export const checkoutBook = (bookId: number, userId: number, dueAt?: string) =>
  axios.post<CirculationRecord>(`${API_URL}/checkout`, { bookId, userId, dueAt: dueAt || null });
export const returnBook = (recordId: number) =>
  axios.post<CirculationRecord>(`${API_URL}/${recordId}/return`);
