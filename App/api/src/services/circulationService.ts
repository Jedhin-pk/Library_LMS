import apiClient from "./apiClient";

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

export type CirculationRecordUpdate = {
  bookId: number;
  userId: number;
  checkedOutAt: string;
  dueAt: string;
  returnedAt: string | null;
};

const API_URL = "http://localhost:5028/api/circulation";

export const getCirculationRecords = () => apiClient.get<CirculationRecord[]>(API_URL);
export const checkoutBook = (bookId: number, userId: number, dueAt?: string) =>
  apiClient.post<CirculationRecord>(`${API_URL}/checkout`, { bookId, userId, dueAt: dueAt || null });
export const returnBook = (recordId: number) =>
  apiClient.post<CirculationRecord>(`${API_URL}/${recordId}/return`);
export const undoReturnBook = (recordId: number) =>
  apiClient.post<CirculationRecord>(`${API_URL}/${recordId}/undo-return`);
export const updateCirculationRecord = (recordId: number, update: CirculationRecordUpdate) =>
  apiClient.put<CirculationRecord>(`${API_URL}/${recordId}`, update);
