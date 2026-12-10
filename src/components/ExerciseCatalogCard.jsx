import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import Card from "./ui/Card";
import ExerciseThumbnail from "./ExerciseThumbnail";
import MuscleGroupTags from "./MuscleGroupTags";

function ExerciseCatalogCard({ exercise, onEdit, onInactivate, onReactivate }) {
  return (
    <Card
      className={`flex-row! justify-between! items-center! py-3! px-4! gap-3 ${
        exercise.active ? "" : "opacity-60"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <ExerciseThumbnail imageUrl={exercise.imageUrl} name={exercise.name} />
        <div className="flex flex-col gap-1 min-w-0">
          <h2 className="text-white font-semibold text-base truncate">
            {exercise.name}
          </h2>
          <MuscleGroupTags muscleGroups={exercise.muscleGroups} />
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onEdit}
          className="text-white/60 hover:text-white cursor-pointer p-2"
          aria-label={`Editar ${exercise.name}`}
        >
          <Pencil size={18} />
        </button>
        {exercise.active ? (
          <button
            type="button"
            onClick={onInactivate}
            className="text-red-400 hover:text-red-300 cursor-pointer p-2"
            aria-label={`Inativar ${exercise.name}`}
          >
            <Trash2 size={18} />
          </button>
        ) : (
          <button
            type="button"
            onClick={onReactivate}
            className="text-[#FFCC00] hover:opacity-70 cursor-pointer p-2"
            aria-label={`Reativar ${exercise.name}`}
          >
            <RotateCcw size={18} />
          </button>
        )}
      </div>
    </Card>
  );
}

export default ExerciseCatalogCard;
