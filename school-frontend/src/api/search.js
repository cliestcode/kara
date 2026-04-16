// src/api/search.js
import api from "./axios";

// Search all data types (students, teachers, documents, etc.)
export async function searchAll(query) {
  if (!query) return [];
  const { data } = await api.get(`/search?q=${encodeURIComponent(query)}`);
  return data.results || [];
}
