import { useContext } from "react";
import { ExercisesContext } from "../contexts/Exercises/ExercisesContext";

export function useExercises() {
  const context = useContext(ExercisesContext);
  if (!context) {
    throw new Error("useExercises deve ser usado dentro de ExercisesProvider");
  }
  return context;
}
