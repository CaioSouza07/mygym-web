import { useCallback, useEffect, useMemo, useState } from "react";
import { ExercisesContext } from "./ExercisesContext";
import { useAuth } from "../../hooks/useAuth";
import { exercisesService } from "../../services/exercisesService";
import { muscleGroupsService } from "../../services/muscleGroupsService";

const byName = (a, b) =>
  a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" });

async function fetchCatalog() {
  const [exercises, muscleGroups] = await Promise.all([
    exercisesService.getAll(),
    muscleGroupsService.getAll(),
  ]);
  return {
    exercises: [...exercises].sort(byName),
    muscleGroups: [...muscleGroups].sort(byName),
  };
}

// Catálogo do usuário: exercícios (ativos e inativos) e grupos musculares.
export function ExercisesProvider({ children }) {
  const [exercises, setExercises] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { user } = useAuth();

  // Recarrega sem mexer em "loading" (que só cobre a carga inicial), para a tela não piscar
  const reload = useCallback(async () => {
    try {
      const data = await fetchCatalog();
      setExercises(data.exercises);
      setMuscleGroups(data.muscleGroups);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    async function loadCatalog() {
      try {
        const data = await fetchCatalog();
        setExercises(data.exercises);
        setMuscleGroups(data.muscleGroups);
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    if (!user) return;
    loadCatalog();
  }, [user]);

  const activeExercises = useMemo(
    () => exercises.filter((exercise) => exercise.active),
    [exercises],
  );

  return (
    <ExercisesContext.Provider
      value={{
        exercises,
        activeExercises,
        muscleGroups,
        loading,
        error,
        reload,
      }}
    >
      {children}
    </ExercisesContext.Provider>
  );
}
