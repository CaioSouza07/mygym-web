import { api } from "./api";

export const muscleGroupsService = {
  getAll: () => api.get("/muscle-groups"),
  create: (data) => api.post("/muscle-groups", data),
  update: (id, data) => api.put(`/muscle-groups/${id}`, data),
  remove: (id) => api.delete(`/muscle-groups/${id}`),
};
