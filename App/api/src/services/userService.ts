import axios from "axios";

export type User = {
  userId: number;
  tenantId: number | null;
  firstName: string | null;
  lastName: string | null;
  username: string;
  email: string;
  role: string | null;
  active: number | null;
  createdById: number | null;
  createdDate: string | null;
  updatedById: number | null;
  updatedDate: string | null;
};

export type UserWrite = {
  tenantId: number | null;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password?: string;
  role: string;
  active: number;
};

const API_URL = "http://localhost:5028/api/users";

export const getUsers = () => axios.get<User[]>(API_URL);
export const getUser = (id: number) => axios.get<User>(`${API_URL}/${id}`);
export const createUser = (user: UserWrite & { password: string }) => axios.post<User>(API_URL, user);
export const updateUser = (userId: number, user: UserWrite) => axios.put<User>(`${API_URL}/${userId}`, user);
export const deleteUser = (userId: number) => axios.delete(`${API_URL}/${userId}`);