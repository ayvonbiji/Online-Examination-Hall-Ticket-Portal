import axios from "axios";

export const api = axios.create({
  baseURL: "/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function fileUrl(pathOrFilename: string | null | undefined) {
  if (!pathOrFilename) return null;
  return `/uploads/${pathOrFilename}`;
}

export function extractError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(err) && err.response?.data?.error) {
    return err.response.data.error as string;
  }
  return fallback;
}
