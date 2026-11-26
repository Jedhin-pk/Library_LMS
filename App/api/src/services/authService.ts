import axios from "axios";

const API_URL = "http://localhost:5028/api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export const login = async (data: LoginRequest) => {
  debugger;
  const response = await axios.post<LoginResponse>(
    `${API_URL}/auth/login`,
    data,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  localStorage.setItem("token", response.data.token);
};
