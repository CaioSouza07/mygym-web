import { api } from "./api";

// { trainingId, exercises: [{ exerciseId, series: [{ repetitions, weight }] }] }
// Envie só as séries concluídas; a API calcula a melhor série de cada exercício.
export async function saveSession(data) {
  const response = await api.post("/sessions", data);
  return response;
}
