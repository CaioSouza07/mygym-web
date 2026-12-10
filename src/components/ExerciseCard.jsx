import { Minus, Plus, Repeat2, Trash2 } from "lucide-react";
import SerieCard from "./SerieCard";
import Card from "./ui/Card";
import ExerciseThumbnail from "./ExerciseThumbnail";

// Exercício da sessão em execução. exercise vem do useWorkoutSession.
function ExerciseCard({
  exercise,
  onToggleCompleted,
  onChangeKg,
  onChangeReps,
  onAddSerie,
  onRemoveSerie,
  onSwap,
  onRemove,
}) {
  const completedCount = exercise.series.filter((s) => s.completed).length;

  return (
    <Card className="gap-3">
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <ExerciseThumbnail
            imageUrl={exercise.imageUrl}
            name={exercise.name}
            size="sm"
          />
          <h2 className="text-white font-semibold text-lg truncate">
            {exercise.name}
          </h2>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-xs text-zinc-500 font-medium mr-1">
            {completedCount}/{exercise.series.length}
          </span>
          <button
            type="button"
            onClick={onSwap}
            className="text-white/60 hover:text-[#FFCC00] cursor-pointer p-1.5"
            aria-label={`Trocar ${exercise.name}`}
            title="Trocar exercício"
          >
            <Repeat2 size={18} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="text-red-400 hover:text-red-300 cursor-pointer p-1.5"
            aria-label={`Remover ${exercise.name}`}
            title="Remover exercício"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-col w-full gap-2">
        {exercise.series.map((serie, index) => (
          <SerieCard
            key={serie.key}
            serie={{ order: index + 1, repetitions: serie.targetReps }}
            checked={serie.completed}
            valueKg={serie.kg}
            valueReps={serie.reps}
            onChangeKg={(e) => onChangeKg(serie.key, e.target.value)}
            onChangeReps={(e) => onChangeReps(serie.key, e.target.value)}
            onClick={() => onToggleCompleted(serie.key)}
          />
        ))}
      </div>

      <div className="flex w-full justify-end gap-2">
        {exercise.series.length > 1 && (
          <button
            type="button"
            onClick={onRemoveSerie}
            className="flex items-center gap-1 text-xs text-white/50 hover:text-white border border-dashed border-zinc-600 rounded-lg px-3 py-1.5 cursor-pointer"
          >
            <Minus size={14} />
            Série
          </button>
        )}
        <button
          type="button"
          onClick={onAddSerie}
          className="flex items-center gap-1 text-xs text-white/50 hover:text-white border border-dashed border-zinc-600 hover:border-[#FFCC00]/50 rounded-lg px-3 py-1.5 cursor-pointer"
        >
          <Plus size={14} />
          Série
        </button>
      </div>
    </Card>
  );
}

export default ExerciseCard;
