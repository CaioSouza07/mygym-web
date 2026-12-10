import { useCallback, useEffect, useState } from "react";

// Versão do formato salvo no localStorage: sessões salvas em outro formato são descartadas.
const SESSION_VERSION = 2;
const DEFAULT_SERIES_COUNT = 3;

const newKey = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const emptySerie = (targetReps = null) => ({
  key: newKey(),
  targetReps,
  reps: "",
  kg: "",
  completed: false,
});

const fromCatalog = (exercise, series) => ({
  key: newKey(),
  exerciseId: exercise.id,
  name: exercise.name,
  imageUrl: exercise.imageUrl,
  series,
});

function buildFromPlan(training) {
  return training.exercises.map((planExercise) => ({
    key: newKey(),
    exerciseId: planExercise.exerciseId,
    name: planExercise.name,
    imageUrl: planExercise.imageUrl,
    series: planExercise.series.map((serie) => emptySerie(serie.repetitions)),
  }));
}

/**
 * Sessão de treino em andamento, salva no localStorage (chave active-workout-{trainingId}).
 * Começa a partir do plano do treino; o usuário pode trocar, remover e adicionar exercícios
 * e séries. As mudanças valem só para esta sessão: o plano do treino não é alterado.
 *
 * exercises: [{ key, exerciseId, name, imageUrl, series: [{ key, targetReps, reps, kg, completed }] }]
 */
function useWorkoutSession(trainingId, training) {
  const storageKey = `active-workout-${trainingId}`;

  const [exercises, setExercises] = useState([]);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (!training) return;

    const saved = localStorage.getItem(storageKey);

    if (saved) {
      try {
        const session = JSON.parse(saved);
        if (session.version === SESSION_VERSION && Array.isArray(session.exercises)) {
          setExercises(session.exercises);
          setInitialized(true);
          return;
        }
      } catch {
        // formato inválido: descarta e recomeça pelo plano
      }
      localStorage.removeItem(storageKey);
    }

    setExercises(buildFromPlan(training));
    setInitialized(true);
  }, [storageKey, training]);

  useEffect(() => {
    if (!initialized) return;

    localStorage.setItem(
      storageKey,
      JSON.stringify({
        version: SESSION_VERSION,
        exercises,
        lastUpdatedAt: Date.now(),
      }),
    );
  }, [storageKey, exercises, initialized]);

  const updateExercise = useCallback((exerciseKey, updateFn) => {
    setExercises((prev) =>
      prev.map((exercise) =>
        exercise.key === exerciseKey ? updateFn(exercise) : exercise,
      ),
    );
  }, []);

  const updateSerie = useCallback(
    (exerciseKey, serieKey, changes) => {
      updateExercise(exerciseKey, (exercise) => ({
        ...exercise,
        series: exercise.series.map((serie) =>
          serie.key === serieKey ? { ...serie, ...changes } : serie,
        ),
      }));
    },
    [updateExercise],
  );

  const addSerie = useCallback(
    (exerciseKey) => {
      updateExercise(exerciseKey, (exercise) => ({
        ...exercise,
        series: [
          ...exercise.series,
          emptySerie(exercise.series[exercise.series.length - 1]?.targetReps ?? null),
        ],
      }));
    },
    [updateExercise],
  );

  const removeLastSerie = useCallback(
    (exerciseKey) => {
      updateExercise(exerciseKey, (exercise) =>
        exercise.series.length > 1
          ? { ...exercise, series: exercise.series.slice(0, -1) }
          : exercise,
      );
    },
    [updateExercise],
  );

  // Exercício fora do plano: entra no fim, com séries sem alvo
  const addExercise = useCallback((catalogExercise) => {
    const series = Array.from({ length: DEFAULT_SERIES_COUNT }, () => emptySerie());
    setExercises((prev) => [...prev, fromCatalog(catalogExercise, series)]);
  }, []);

  // Troca mantendo a posição e o número de séries (com os alvos), mas limpando os valores
  const swapExercise = useCallback(
    (exerciseKey, catalogExercise) => {
      updateExercise(exerciseKey, (exercise) => ({
        ...fromCatalog(
          catalogExercise,
          exercise.series.map((serie) => emptySerie(serie.targetReps)),
        ),
        key: exercise.key,
      }));
    },
    [updateExercise],
  );

  const removeExercise = useCallback((exerciseKey) => {
    setExercises((prev) => prev.filter((exercise) => exercise.key !== exerciseKey));
  }, []);

  const clearSession = useCallback(() => {
    setInitialized(false);
    localStorage.removeItem(storageKey);
    setExercises([]);
  }, [storageKey]);

  return {
    exercises,
    initialized,
    updateSerie,
    addSerie,
    removeLastSerie,
    addExercise,
    swapExercise,
    removeExercise,
    clearSession,
  };
}

export default useWorkoutSession;
