import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import { RotateCcw, X } from "lucide-react";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Label from "./ui/Label";
import Button from "./ui/Button";
import Chip from "./ui/Chip";
import ErrorFieldInfo from "./ErrorFieldInfo";
import ExerciseThumbnail from "./ExerciseThumbnail";
import { useExercises } from "../hooks/useExercises";
import { exercisesService } from "../services/exercisesService";
import { sameName } from "../utils/text";

const exerciseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nome do exercício é obrigatório")
    .max(150, "Máximo de 150 caracteres"),
  imageUrl: z
    .string()
    .trim()
    .max(2048, "Link muito longo")
    .refine((value) => value === "" || /^https?:\/\/\S+$/.test(value), {
      message: "Informe um link http(s) válido",
    }),
});

// Cadastro/edição de exercício. exercise = null para criar.
function ExerciseFormModal({ exercise, onClose, onSaved }) {
  const { exercises, muscleGroups, reload } = useExercises();
  const isEdit = !!exercise;

  const [selectedGroups, setSelectedGroups] = useState(
    exercise?.muscleGroups.map((group) => group.id) ?? [],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(exerciseSchema),
    defaultValues: {
      name: exercise?.name ?? "",
      imageUrl: exercise?.imageUrl ?? "",
    },
  });

  const name = watch("name");
  const imageUrl = watch("imageUrl");
  const validImage = /^https?:\/\/\S+$/.test(imageUrl?.trim() ?? "");

  // Nome já usado por um exercício inativo: oferece reativar em vez de criar
  const inactiveWithSameName =
    !isEdit && name?.trim()
      ? exercises.find((ex) => !ex.active && sameName(ex.name, name))
      : null;

  const toggleGroup = (id) => {
    setSelectedGroups((prev) =>
      prev.includes(id) ? prev.filter((groupId) => groupId !== id) : [...prev, id],
    );
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: data.name,
        imageUrl: data.imageUrl || null,
        muscleGroupIds: selectedGroups,
      };
      const saved = isEdit
        ? await exercisesService.update(exercise.id, payload)
        : await exercisesService.create(payload);
      await reload();
      onSaved?.(saved, isEdit ? "Exercício atualizado!" : "Exercício criado!");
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
      const reactivated = await exercisesService.reactivate(inactiveWithSameName.id);
      await reload();
      onSaved?.(reactivated, "Exercício reativado!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal handleClose={onClose}>
      <form
        className="flex flex-col gap-4"
        autoComplete="off"
        onSubmit={handleSubmit(onSubmit)}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-white text-lg font-semibold">
            {isEdit ? "Editar exercício" : "Novo exercício"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-white/60 hover:text-white cursor-pointer"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="exercise-name" className="text-white/70 text-base!">
            Nome
          </Label>
          <Input
            id="exercise-name"
            placeholder="Ex: Supino reto"
            {...register("name")}
            error={!!errors.name}
          />
          <ErrorFieldInfo error={errors.name} />
          {inactiveWithSameName && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-700 p-2">
              <span className="text-white/60 text-sm">
                Já existe “{inactiveWithSameName.name}” inativo.
              </span>
              <Button
                variant="secondary"
                className="max-w-fit gap-1 text-sm py-1!"
                onClick={handleReactivate}
                disabled={saving}
              >
                <RotateCcw size={14} />
                Reativar
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="exercise-image" className="text-white/70 text-base!">
            Imagem ou GIF (link, opcional)
          </Label>
          <div className="flex items-center gap-3">
            <ExerciseThumbnail
              imageUrl={validImage ? imageUrl.trim() : null}
              name={name || "Exercício"}
            />
            <Input
              id="exercise-image"
              placeholder="https://..."
              {...register("imageUrl")}
              error={!!errors.imageUrl}
            />
          </div>
          <ErrorFieldInfo error={errors.imageUrl} />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-white/70 font-semibold">Grupos musculares</span>
          {muscleGroups.length === 0 ? (
            <span className="text-white/40 text-sm">
              Nenhum grupo cadastrado. Use “Gerenciar grupos” na tela de exercícios.
            </span>
          ) : (
            <div className="flex flex-wrap gap-2">
              {muscleGroups.map((group) => (
                <Chip
                  key={group.id}
                  selected={selectedGroups.includes(group.id)}
                  onClick={() => toggleGroup(group.id)}
                >
                  {group.name}
                </Chip>
              ))}
            </div>
          )}
        </div>

        {error && <span className="text-red-500 text-sm">{error}</span>}

        <div className="flex gap-3 border-t border-zinc-800 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default ExerciseFormModal;
