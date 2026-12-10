import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { Plus } from "lucide-react";
import Label from "./ui/Label";
import Input from "./ui/Input";
import Button from "./ui/Button";
import MenuDropdown from "./ui/MenuDropdown";
import ErrorFieldInfo from "./ErrorFieldInfo";
import ExerciseCardCreate from "./ExerciseCardCreate";
import ExercisePicker from "./ExercisePicker";
import ModalConfirmation from "./ModalConfirmation";

const weekDays = [
  { value: "sunday", name: "Domingo" },
  { value: "monday", name: "Segunda" },
  { value: "tuesday", name: "Terça" },
  { value: "wednesday", name: "Quarta" },
  { value: "thursday", name: "Quinta" },
  { value: "friday", name: "Sexta" },
  { value: "saturday", name: "Sábado" },
];

const trainingSchema = z.object({
  name: z.string().min(1, "Nome do treino é obrigatório"),
  exercises: z.array(z.any()).min(1, "Adicione pelo menos 1 exercício"),
});

const DEFAULT_SERIES = [
  { order: 1, repetitions: 12 },
  { order: 2, repetitions: 12 },
  { order: 3, repetitions: 12 },
];

/**
 * Formulário do treino (plano), usado em criar e editar.
 * Exercícios do plano: [{ exerciseId, name, imageUrl, series: [{ order, repetitions }] }]
 * onSubmit recebe o payload da API: { name, weekDay, exercises: [{ exerciseId, series }] }
 */
function TrainingForm({
  initialValues = { name: "", weekDay: "sunday", exercises: [] },
  onSubmit,
  confirmTitle,
  confirmDescription,
  confirmYesText = "OK",
}) {
  const [exercises, setExercises] = useState(initialValues.exercises);
  const [weekDay, setWeekDay] = useState(initialValues.weekDay);
  const [openPicker, setOpenPicker] = useState(false);
  const [dataModal, setDataModal] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      name: initialValues.name,
      exercises: initialValues.exercises,
    },
  });

  const updateExercises = (updater) => {
    setExercises((prev) => {
      const updated = updater(prev);
      setValue("exercises", updated, { shouldValidate: true });
      return updated;
    });
  };

  const updateSeries = (exerciseIndex, updateFn) => {
    updateExercises((prev) =>
      prev.map((exercise, index) =>
        index === exerciseIndex
          ? { ...exercise, series: updateFn(exercise.series) }
          : exercise,
      ),
    );
  };

  const handleSelectExercise = (exercise) => {
    setOpenPicker(false);
    updateExercises((prev) => [
      ...prev,
      {
        exerciseId: exercise.id,
        name: exercise.name,
        imageUrl: exercise.imageUrl,
        series: DEFAULT_SERIES,
      },
    ]);
  };

  const handleRemoveExercise = (indexRemove) => {
    updateExercises((prev) => prev.filter((_, index) => index !== indexRemove));
  };

  const handleAddSerie = (exerciseIndex) => {
    updateSeries(exerciseIndex, (series) => [
      ...series,
      {
        order: series.length + 1,
        repetitions: series[series.length - 1]?.repetitions ?? 12,
      },
    ]);
  };

  const handleRemoveSerie = (exerciseIndex) => {
    updateSeries(exerciseIndex, (series) => series.slice(0, -1));
  };

  const handleChangeRepetitions = (exerciseIndex, serieIndex, repetitions) => {
    updateSeries(exerciseIndex, (series) =>
      series.map((serie, index) =>
        index === serieIndex
          ? { ...serie, repetitions: Number(repetitions) }
          : serie,
      ),
    );
  };

  const openConfirmation = handleSubmit((data) => setDataModal(data));

  const handleConfirm = () => {
    const data = dataModal;
    setDataModal(null);
    onSubmit({
      name: data.name,
      weekDay: weekDay.toUpperCase(),
      exercises: exercises.map((exercise) => ({
        exerciseId: exercise.exerciseId,
        series: exercise.series.map(({ order, repetitions }) => ({
          order,
          repetitions,
        })),
      })),
    });
  };

  return (
    <>
      <div className="flex w-full flex-col lg:flex-row gap-8">
        <form
          className="flex flex-col gap-4 w-full lg:w-80 lg:sticky lg:top-4 lg:self-start"
          autoComplete="nope"
          onSubmit={openConfirmation}
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-4">
              <Label htmlFor="name" className="text-white/70">
                Nome do Treino
              </Label>
              <Input
                placeholder="Ex: Treino - Costas e Bíceps"
                id="name"
                {...register("name")}
                error={!!errors.name}
              />
              <ErrorFieldInfo error={errors.name} />
            </div>
            <MenuDropdown
              id="weekDay"
              label="Dia da Semana"
              options={weekDays}
              className="text-white/70"
              value={weekDay}
              onChange={(e) => setWeekDay(e.target.value)}
            />
          </div>
          <Button type="submit" className="mt-2 hidden lg:flex">
            Salvar Treino
          </Button>
        </form>

        <div className="flex flex-col gap-4 flex-1 lg:self-start">
          <Label className="text-white/70 text-lg! ">Exercícios</Label>
          {exercises.map((exercise, index) => (
            <ExerciseCardCreate
              key={exercise.exerciseId}
              exercise={exercise}
              onRemove={() => handleRemoveExercise(index)}
              onAddSerie={() => handleAddSerie(index)}
              onRemoveSerie={() => handleRemoveSerie(index)}
              onChangeRepetitions={(serieIndex, repetitions) =>
                handleChangeRepetitions(index, serieIndex, repetitions)
              }
            />
          ))}
          <div className="flex flex-col gap-1">
            <Button
              variant="secondary"
              className="gap-2"
              onClick={() => setOpenPicker(true)}
            >
              <Plus className="w-4 h-4" />
              Adicionar exercício
            </Button>
            <ErrorFieldInfo error={errors.exercises} />
          </div>
        </div>
      </div>

      {/* Botão fixo no rodapé para mobile (fora do <form>, por isso dispara o submit direto) */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-linear-to-t from-black via-black/95 to-transparent lg:hidden">
        <Button onClick={openConfirmation}>Salvar Treino</Button>
      </div>

      {openPicker && (
        <ExercisePicker
          excludeIds={exercises.map((exercise) => exercise.exerciseId)}
          onSelect={handleSelectExercise}
          onClose={() => setOpenPicker(false)}
        />
      )}

      {dataModal && (
        <ModalConfirmation
          title={confirmTitle}
          description={confirmDescription}
          yesText={confirmYesText}
          handleYes={handleConfirm}
          handleNo={() => setDataModal(null)}
          handleClose={() => setDataModal(null)}
        />
      )}
    </>
  );
}

export default TrainingForm;
