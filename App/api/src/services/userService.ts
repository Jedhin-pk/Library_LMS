import apiClient from "./apiClient";

export type User = {
  userId: number;
  tenantId: number | null;
  firstName: string | null;
  lastName: string | null;
  gender: string | null;
  age: number | null;
  phoneNumber: string | null;
  username: string | null;
  email: string | null;
  role: string | null;
  permissions: string[];
  active: number | null;
  createdById: number | null;
  createdDate: string | null;
  updatedById: number | null;
  updatedDate: string | null;
};

export type UserWrite = {
  tenantId?: number | null;
  firstName: string;
  lastName: string;
  gender: string;
  age: number | null;
  phoneNumber: string;
  username?: string | null;
  email?: string | null;
  password?: string;
  role: string;
  permissions: string[];
  active: number;
};

const API_URL = "http://localhost:5028/api/users";

export const getUsers = () => apiClient.get<User[]>(API_URL);
export const getUser = (id: number) => apiClient.get<User>(`${API_URL}/${id}`);
export const createUser = (user: UserWrite) => apiClient.post<User>(API_URL, user);
export const updateUser = (userId: number, user: UserWrite) => apiClient.put<User>(`${API_URL}/${userId}`, user);
export const deleteUser = (userId: number) => apiClient.delete(`${API_URL}/${userId}`);