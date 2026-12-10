import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ChevronDown, ChevronUp, Dumbbell, Plus, Search, Tags } from "lucide-react";
import LayoutPage from "../components/layout/LayoutPage";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import AlertCard from "../components/ui/AlertCard";
import Spinner from "../components/ui/Spinner";
import ModalConfirmation from "../components/ModalConfirmation";
import MuscleGroupFilter from "../components/MuscleGroupFilter";
import ExerciseCatalogCard from "../components/ExerciseCatalogCard";
import ExerciseFormModal from "../components/ExerciseFormModal";
import MuscleGroupsModal from "../components/MuscleGroupsModal";
import { useExercises } from "../hooks/useExercises";
import { exercisesService } from "../services/exercisesService";
import { normalizeText } from "../utils/text";

function ExercisesPage() {
  const { exercises, muscleGroups, loading, reload } = useExercises();

  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState(null);
  const [showInactive, setShowInactive] = useState(false);

  // formExercise: undefined = fechado, null = novo, objeto = edição
  const [formExercise, setFormExercise] = useState(undefined);
  const [openGroups, setOpenGroups] = useState(false);
  const [toInactivate, setToInactivate] = useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const filtered = useMemo(() => {
    const term = normalizeText(search);
    return exercises.filter(
      (exercise) =>
        (!groupId || exercise.muscleGroups.some((g) => g.id === groupId)) &&
        normalizeText(exercise.name).includes(term),
    );
  }, [exercises, groupId, search]);

  const active = filtered.filter((exercise) => exercise.active);
  const inactive = filtered.filter((exercise) => !exercise.active);

  const handleInactivate = async () => {
    const exercise = toInactivate;
    setToInactivate(null);
    setSaving(true);
    try {
      await exercisesService.inactivate(exercise.id);
      await reload();
      setSuccess(`“${exercise.name}” foi inativado. O histórico continua salvo.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReactivate = async (exercise) => {
    setSaving(true);
    try {
      await exercisesService.reactivate(exercise.id);
      await reload();
      setSuccess(`“${exercise.name}” foi reativado.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const renderCard = (exercise) => (
    <ExerciseCatalogCard
      key={exercise.id}
      exercise={exercise}
      onEdit={() => setFormExercise(exercise)}
      onInactivate={() => setToInactivate(exercise)}
      onReactivate={() => handleReactivate(exercise)}
    />
  );

  return (
    <LayoutPage>
      <Helmet>
        <title>Exercícios - MyGym</title>
      </Helmet>

      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-white text-2xl font-semibold">Meus Exercícios</h1>
          <span className="text-white/50 text-sm lg:text-lg">
            Monte seu catálogo e use nos seus treinos
          </span>
        </div>
        <Button className="p-3! max-w-fit gap-2" onClick={() => setFormExercise(null)}>
          <Plus className="w-6 h-6" />
          <p className="hidden lg:inline">Novo exercício</p>
        </Button>
      </div>

      <div className="flex w-full flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <Input
              placeholder="Buscar exercício"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9!"
            />
          </div>
          <Button
            variant="secondary"
            className="max-w-fit gap-2 whitespace-nowrap"
            onClick={() => setOpenGroups(true)}
          >
            <Tags size={18} />
            <span className="hidden sm:inline">Gerenciar grupos</span>
          </Button>
        </div>
        <MuscleGroupFilter
          muscleGroups={muscleGroups}
          value={groupId}
          onChange={setGroupId}
        />
      </div>

      <div className="flex w-full flex-col gap-2">
        {active.map(renderCard)}

        {!loading && active.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center w-full py-12 px-4 gap-4 border border-dashed border-white/10 rounded-2xl">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-[#FFCC00]/10">
              <Dumbbell size={26} className="text-[#FFCC00]" />
            </div>
            <p className="text-white/60 text-sm max-w-xs">
              {exercises.length === 0
                ? "Você ainda não cadastrou exercícios. Crie o primeiro!"
                : "Nenhum exercício encontrado com esses filtros."}
            </p>
          </div>
        )}
      </div>

      {inactive.length > 0 && (
        <div className="flex w-full flex-col gap-2">
          <button
            type="button"
            onClick={() => setShowInactive((prev) => !prev)}
            className="flex items-center gap-2 text-white/60 hover:text-white cursor-pointer self-start"
          >
            {showInactive ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            Inativos ({inactive.length})
          </button>
          {showInactive && inactive.map(renderCard)}
        </div>
      )}

      {formExercise !== undefined && (
        <ExerciseFormModal
          exercise={formExercise}
          onClose={() => setFormExercise(undefined)}
          onSaved={(_, message) => {
            setFormExercise(undefined);
            setSuccess(message);
          }}
        />
      )}

      {openGroups && <MuscleGroupsModal onClose={() => setOpenGroups(false)} />}

      {toInactivate && (
        <ModalConfirmation
          title="Inativar exercício?"
          description={`“${toInactivate.name}” sairá das buscas, mas o histórico continua no gráfico de carga.`}
          yesText="Inativar"
          handleYes={handleInactivate}
          handleNo={() => setToInactivate(null)}
          handleClose={() => setToInactivate(null)}
        />
      )}

      {(loading || saving) && <Spinner />}

      <AlertCard show={!!error} onClose={() => setError(null)} duration={6000}>
        {error}
      </AlertCard>
      <AlertCard show={!!success} type="success" onClose={() => setSuccess(null)}>
        {success}
      </AlertCard>
    </LayoutPage>
  );
}

export default ExercisesPage;
