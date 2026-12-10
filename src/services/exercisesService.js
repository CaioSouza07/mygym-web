import { api } from "./api";

export const exercisesService = {
  // Todos os exercícios do usuário, ativos e inativos
  getAll: () => api.get("/exercises"),
  create: (data) => api.post("/exercises", data),
  update: (id, data) => api.put(`/exercises/${id}`, data),
  // Inativa (soft delete): o histórico do exercício continua
  inactivate: (id) => api.delete(`/exercises/${id}`),
  reactivate: (id) => api.patch(`/exercises/${id}/reactivate`),
};
