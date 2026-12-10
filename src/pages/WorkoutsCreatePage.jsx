import { useState } from "react";
import { useNavigate } from "react-router";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";
import LayoutPage from "../components/layout/LayoutPage";
import TrainingForm from "../components/TrainingForm";
import AlertCard from "../components/ui/AlertCard";
import Spinner from "../components/ui/Spinner";
import { useTraining } from "../hooks/useTraining";
import { createTraining } from "../services/trainingsService";

function WorkoutsCreatePage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { reload } = useTraining();
  const navigate = useNavigate();

  const handleCreateTraining = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      await createTraining(payload);
      reload();
      navigate("/workouts", {
        state: {
          success: "Treino criado com sucesso!",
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
        <title>Criar Treino - MyGym</title>
      </Helmet>
      <button
        onClick={() => navigate("/workouts")}
        className="flex items-center gap-2 text-white/70 hover:text-white cursor-pointer self-start"
      >
        <ArrowLeft size={20} />
        <span>Voltar</span>
      </button>
      <h1 className="text-white text-2xl font-semibold w-full">Novo Treino</h1>

      <TrainingForm
        onSubmit={handleCreateTraining}
        confirmTitle="Cadastro de Treino"
        confirmDescription="Você deseja cadastrar este novo treino?"
        confirmYesText="Cadastrar"
      />

      <AlertCard show={!!error} onClose={() => setError(null)}>
        {error}
      </AlertCard>
      {loading && <Spinner />}
    </LayoutPage>
  );
}

export default WorkoutsCreatePage;
