import { useMemo, useState } from "react";
import { Plus, RotateCcw, Search, X } from "lucide-react";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Button from "./ui/Button";
import ExerciseThumbnail from "./ExerciseThumbnail";
import MuscleGroupFilter from "./MuscleGroupFilter";
import MuscleGroupTags from "./MuscleGroupTags";
import { useExercises } from "../hooks/useExercises";
import { exercisesService } from "../services/exercisesService";
import { normalizeText, sameName } from "../utils/text";

// Busca de exercícios do catálogo (só ativos). Se não achar, permite criar ali mesmo.
// excludeIds: exercícios que já estão no treino/sessão (não podem se repetir).
function ExercisePicker({ title = "Adicionar exercício", excludeIds = [], onSelect, onClose }) {
  const { exercises, activeExercises, muscleGroups, reload } = useExercises();

  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const term = search.trim();

  const options = useMemo(() => {
    const normalized = normalizeText(term);
    return activeExercises.filter(
      (exercise) =>
        !excludeIds.includes(exercise.id) &&
        (!groupId || exercise.muscleGroups.some((g) => g.id === groupId)) &&
        normalizeText(exercise.name).includes(normalized),
    );
  }, [activeExercises, excludeIds, groupId, term]);

  const existing = term
    ? exercises.find((exercise) => sameName(exercise.name, term))
    : null;

  const handleCreate = async () => {
    setSaving(true);
    setError(null);
    try {
      const created = await exercisesService.create({
        name: term,
        muscleGroupIds: groupId ? [groupId] : [],
      });
      await reload();
      onSelect(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReactivate = async () => {
    setSaving(true);
    setError(null);
    try {
      const reactivated = await exercisesService.reactivate(existing.id);
      await reload();
      onSelect(reactivated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal handleClose={onClose}>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-white text-lg font-semibold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-white/60 hover:text-white cursor-pointer"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
          />
          <Input
            autoFocus
            placeholder="Buscar exercício"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9!"
          />
        </div>

        <MuscleGroupFilter
          muscleGroups={muscleGroups}
          value={groupId}
          onChange={setGroupId}
        />

        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
          {options.map((exercise) => (
            <button
              key={exercise.id}
              type="button"
              onClick={() => onSelect(exercise)}
              className="flex items-center gap-3 w-full text-left rounded-xl border border-zinc-700 bg-zinc-950 p-2 hover:border-[#FFCC00]/60 cursor-pointer"
            >
              <ExerciseThumbnail
                imageUrl={exercise.imageUrl}
                name={exercise.name}
                size="sm"
              />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-white font-medium truncate">
                  {exercise.name}
                </span>
                <MuscleGroupTags muscleGroups={exercise.muscleGroups} />
              </div>
            </button>
          ))}

          {options.length === 0 && !term && (
            <p className="text-white/40 text-sm text-center py-4">
              Nenhum exercício disponível. Digite um nome para criar.
            </p>
          )}
        </div>

        {term && !existing && (
          <Button variant="secondary" className="gap-2" onClick={handleCreate} disabled={saving}>
            <Plus size={16} />
            <span className="truncate">Criar “{term}”</span>
          </Button>
        )}

        {existing?.active && excludeIds.includes(existing.id) && (
          <span className="text-white/50 text-sm text-center">
            “{existing.name}” já foi adicionado.
          </span>
        )}

        {existing && !existing.active && (
          <div className="flex flex-col gap-2 rounded-xl border border-zinc-700 p-3">
            <span className="text-white/60 text-sm">
              “{existing.name}” está inativo.
            </span>
            <Button variant="secondary" className="gap-2" onClick={handleReactivate} disabled={saving}>
              <RotateCcw size={16} />
              Reativar e adicionar
            </Button>
          </div>
        )}

        {error && <span className="text-red-500 text-sm">{error}</span>}
      </div>
    </Modal>
  );
}

export default ExercisePicker;
