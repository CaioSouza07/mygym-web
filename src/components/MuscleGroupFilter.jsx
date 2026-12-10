import Chip from "./ui/Chip";

// Filtro por grupo muscular. value = id do grupo selecionado, ou null para "Todos".
function MuscleGroupFilter({ muscleGroups = [], value, onChange }) {
  if (muscleGroups.length === 0) return null;

  return (
    <div className="flex w-full gap-2 overflow-x-auto pb-1">
      <Chip selected={!value} onClick={() => onChange(null)}>
        Todos
      </Chip>
      {muscleGroups.map((group) => (
        <Chip
          key={group.id}
          selected={value === group.id}
          onClick={() => onChange(value === group.id ? null : group.id)}
        >
          {group.name}
        </Chip>
      ))}
    </div>
  );
}

export default MuscleGroupFilter;
