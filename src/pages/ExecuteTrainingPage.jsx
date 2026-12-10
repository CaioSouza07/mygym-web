import { useNavigate, useParams } from "react-router";
import { useContext, useCallback, useEffect, useState } from "react";
import { getTrainingById } from "../services/trainingsService";
import LayoutPage from "../components/layout/LayoutPage";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Plus, Trophy } from "lucide-react";
import ExerciseCard from "../components/ExerciseCard";
import ExercisePicker from "../components/ExercisePicker";
import ModalConfirmation from "../components/ModalConfirmation";
import ModalCongratulations from "../components/ModalCongratulations";
import Button from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import AlertCard from "../components/ui/AlertCard";
import { saveSession } from "../services/sessionsService";
import TimerTraining from "../components/TimerTraining";
import { AuthContext } from "../contexts/Auth/AuthContext";
import useWorkoutSession from "../hooks/useWorkoutSession";

function ExecuteTrainingPage() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [training, setTraining] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [timer, setTimer] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openModalLeft, setOpenModalLeft] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [timestampTimer, setTimestampTimer] = useState(null);
  const [finalSeries, setFinalSeries] = useState({ completed: 0, total: 0 });

  // picker: null | { mode: "add" } | { mode: "swap", exerciseKey, name }
  const [picker, setPicker] = useState(null);
  const [toRemove, setToRemove] = useState(null);

  const navigate = useNavigate();

  const {
    exercises,
    updateSerie,
    addSerie,
    removeLastSerie,
    addExercise,
    swapExercise,
    removeExercise,
    clearSession,
  } = useWorkoutSession(id, training);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);

        const data = await getTrainingById(id);

        setTraining(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  const handleToggleCompleted = useCallback(
    (exercise, serieKey) => {
      const serie = exercise.series.find((s) => s.key === serieKey);
      const newCompleted = !serie.completed;

      if (newCompleted) {
        setTimer(true);
        setTimestampTimer(Date.now());
      }

      updateSerie(exercise.key, serieKey, { completed: newCompleted });
    },
    [updateSerie],
  );

  const handleSelectFromPicker = (catalogExercise) => {
    if (picker?.mode === "swap") {
      swapExercise(picker.exerciseKey, catalogExercise);
    } else {
      addExercise(catalogExercise);
    }
    setPicker(null);
  };

  const totalSeries = exercises.reduce((acc, ex) => acc + ex.series.length, 0);
  const completedSeries = exercises.reduce(
    (acc, ex) => acc + ex.series.filter((s) => s.completed).length,
    0,
  );

  // Só vão para o histórico as séries concluídas, com reps e peso maiores que zero
  const handleExecuteTraining = async () => {
    setLoading(true);

    try {
      const payload = {
        trainingId: id,
        exercises: exercises
          .map((exercise) => ({
            exerciseId: exercise.exerciseId,
            series: exercise.series
              .filter(
                (s) => s.completed && Number(s.kg) > 0 && Number(s.reps) > 0,
              )
              .map((s) => ({
                repetitions: Number(s.reps),
                weight: Number(s.kg),
              })),
          }))
          .filter((exercise) => exercise.series.length > 0),
      };

      if (payload.exercises.length === 0) {
        throw new Error(
          "Complete pelo menos uma série com peso maior que zero.",
        );
      }

      await saveSession(payload);
      setFinalSeries({ completed: completedSeries, total: totalSeries });
      clearSession();
      setShowCongrats(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoHome = useCallback(() => {
    navigate("/");
  }, [navigate]);

  return (
    <LayoutPage>
      <Helmet>
        <title>Executar Treino - MyGym</title>
      </Helmet>
      <button
        onClick={() => setOpenModalLeft(true)}
        className="flex items-center gap-2 text-red-800 hover:opacity-80 cursor-pointer self-start"
      >
        <ArrowLeft size={20} />
        <span>Sair do treino</span>
      </button>

      <div className="flex flex-col w-full">
        <h1 className="text-white text-2xl font-semibold w-full">
          {training?.name}
        </h1>
        <div className="flex items-center justify-between w-full">
          <h3 className="text-white/70">Sessão ativa</h3>
          {totalSeries > 0 && (
            <span className="text-xs text-zinc-400 font-medium">
              {completedSeries}/{totalSeries} séries
            </span>
          )}
        </div>
      </div>

      {timer && (
        <TimerTraining
          duration={user?.preferences?.defaultRestTime}
          onFinish={() => setTimer(false)}
          timestamp={timestampTimer}
        />
      )}

      {exercises.map((exercise) => (
        <ExerciseCard
          key={exercise.key}
          exercise={exercise}
          onToggleCompleted={(serieKey) =>
            handleToggleCompleted(exercise, serieKey)
          }
          onChangeKg={(serieKey, value) =>
            updateSerie(exercise.key, serieKey, { kg: value })
          }
          onChangeReps={(serieKey, value) =>
            updateSerie(exercise.key, serieKey, { reps: value })
          }
          onAddSerie={() => addSerie(exercise.key)}
          onRemoveSerie={() => removeLastSerie(exercise.key)}
          onSwap={() =>
            setPicker({
              mode: "swap",
              exerciseKey: exercise.key,
              name: exercise.name,
            })
          }
          onRemove={() => setToRemove(exercise)}
        />
      ))}

      {training && (
        <Button
          variant="secondary"
          className="gap-2"
          onClick={() => setPicker({ mode: "add" })}
        >
          <Plus size={18} />
          Adicionar exercício
        </Button>
      )}

      <Button className="max-w-1/2 gap-2" onClick={() => setOpenModal(true)}>
        <Trophy size={18} />
        Finalizar Treino
      </Button>

      {loading && <Spinner />}
      <AlertCard show={!!error} onClose={() => setError(false)}>
        {error}
      </AlertCard>

      {picker && (
        <ExercisePicker
          title={
            picker.mode === "swap"
              ? `Trocar ${picker.name} por...`
              : "Adicionar exercício"
          }
          excludeIds={exercises.map((exercise) => exercise.exerciseId)}
          onSelect={handleSelectFromPicker}
          onClose={() => setPicker(null)}
        />
      )}

      {toRemove && (
        <ModalConfirmation
          handleYes={() => {
            removeExercise(toRemove.key);
            setToRemove(null);
          }}
          handleClose={() => setToRemove(null)}
          handleNo={() => setToRemove(null)}
          title="Remover exercício?"
          description={`“${toRemove.name}” sai só deste treino de hoje. O plano do treino não muda.`}
          yesText="Remover"
        />
      )}

      {openModal && (
        <ModalConfirmation
          handleYes={() => {
            setOpenModal(false);
            handleExecuteTraining();
          }}
          handleClose={() => setOpenModal(false)}
          handleNo={() => setOpenModal(false)}
          title="Finalizar Treino"
          description="Deseja finalizar o treino de hoje? "
          yesText="Sim"
        />
      )}

      {openModalLeft && (
        <ModalConfirmation
          handleYes={() => {
            setOpenModalLeft(false);
            clearSession();
            navigate("/");
          }}
          handleClose={() => setOpenModalLeft(false)}
          handleNo={() => setOpenModalLeft(false)}
          title="Sair do Treino?"
          description="Deseja sair do treino? (perderá a sessão atual) "
          yesText="Sim"
        />
      )}

      <ModalCongratulations
        open={showCongrats}
        onClose={handleGoHome}
        onGoHome={handleGoHome}
        completedSeries={finalSeries.completed}
        totalSeries={finalSeries.total}
      />
    </LayoutPage>
  );
}

export default ExecuteTrainingPage;
