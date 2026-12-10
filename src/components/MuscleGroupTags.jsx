import Chip from "./ui/Chip";

function MuscleGroupTags({ muscleGroups = [] }) {
  if (muscleGroups.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {muscleGroups.map((group) => (
        <Chip key={group.id} className="px-2! py-0.5! text-[11px]!">
          {group.name}
        </Chip>
      ))}
    </div>
  );
}

export default MuscleGroupTags;
