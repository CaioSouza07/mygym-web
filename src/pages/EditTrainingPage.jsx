import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";
import LayoutPage from "../components/layout/LayoutPage";
import TrainingForm from "../components/TrainingForm";
import AlertCard from "../components/ui/AlertCard";
import Spinner from "../components/ui/Spinner";
import { useTraining } from "../hooks/useTraining";
import { getTrainingById, updateTraining } from "../services/trainingsService";

function EditTrainingPage() {
  const { id } = useParams();
  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { reload } = useTraining();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const data = await getTrainingById(id);
        setInitialValues({
          name: data.name,
          weekDay: data.weekDay.toLowerCase(),
          exercises: data.exercises.map((exercise) => ({
            exerciseId: exercise.exerciseId,
            name: exercise.name,
            imageUrl: exercise.imageUrl,
            series: exercise.series.map(({ order, repetitions }) => ({
              order,
              repetitions,
            })),
          })),
        });
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  const handleEditTraining = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      await updateTraining(id, payload);
      reload();
      navigate("/workouts", {
        state: {
          success: "Treino editado com sucesso!",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LayoutPage>
      <Helmet>
        <title>Editar Treino - MyGym</title>
      </Helmet>
      <button
        onClick={() => navigate("/workouts")}
        className="flex items-center gap-2 text-white/70 hover:text-white cursor-pointer self-start"
      >
        <ArrowLeft size={20} />
        <span>Voltar</span>
      </button>

      <h1 className="text-white text-2xl font-semibold w-full">
        Editar Treino
      </h1>

      {initialValues && (
        <TrainingForm
          initialValues={initialValues}
          onSubmit={handleEditTraining}
          confirmTitle="Editar Treino"
          confirmDescription="Confirma a edição do treino?"
        />
      )}

      {loading && <Spinner />}
      <AlertCard show={!!error} onClose={() => setError(null)}>
        {error}
      </AlertCard>
    </LayoutPage>
  );
}

export default EditTrainingPage;
