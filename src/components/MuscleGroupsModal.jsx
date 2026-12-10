import { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import Modal from "./ui/Modal";
import Input from "./ui/Input";
import Button from "./ui/Button";
import ModalConfirmation from "./ModalConfirmation";
import { useExercises } from "../hooks/useExercises";
import { muscleGroupsService } from "../services/muscleGroupsService";

// Cadastro dos grupos musculares do usuário (criar, renomear, excluir).
function MuscleGroupsModal({ onClose }) {
  const { muscleGroups, reload } = useExercises();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const run = async (action) => {
    setSaving(true);
    setError(null);
    try {
      await action();
      await reload();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const ok = await run(() => muscleGroupsService.create({ name: newName.trim() }));
    if (ok) setNewName("");
  };

  const handleRename = async () => {
    if (!editingName.trim()) return;
    const ok = await run(() =>
      muscleGroupsService.update(editingId, { name: editingName.trim() }),
    );
    if (ok) setEditingId(null);
  };

  const handleDelete = async () => {
    const group = toDelete;
    setToDelete(null);
    await run(() => muscleGroupsService.remove(group.id));
  };

  return (
    <Modal handleClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-white text-lg font-semibold">Grupos musculares</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-white/60 hover:text-white cursor-pointer"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <form className="flex gap-2" onSubmit={handleCreate} autoComplete="off">
          <Input
            placeholder="Novo grupo (ex: Peito)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <Button type="submit" className="max-w-fit gap-1" disabled={saving}>
            <Plus size={16} />
          </Button>
        </form>

        <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
          {muscleGroups.length === 0 && (
            <p className="text-white/40 text-sm text-center py-2">
              Nenhum grupo cadastrado.
            </p>
          )}
          {muscleGroups.map((group) => (
            <div
              key={group.id}
              className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2"
            >
              {editingId === group.id ? (
                <>
                  <Input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleRename()}
                    className="py-1!"
                  />
                  <button
                    type="button"
                    onClick={handleRename}
                    disabled={saving}
                    className="text-green-500 hover:opacity-70 cursor-pointer p-1"
                    aria-label="Salvar"
                  >
                    <Check size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-white/50 hover:opacity-70 cursor-pointer p-1"
                    aria-label="Cancelar"
                  >
                    <X size={18} />
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-white truncate">{group.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(group.id);
                      setEditingName(group.name);
                    }}
                    className="text-white/60 hover:text-white cursor-pointer p-1"
                    aria-label={`Renomear ${group.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setToDelete(group)}
                    className="text-red-400 hover:text-red-300 cursor-pointer p-1"
                    aria-label={`Excluir ${group.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        {error && <span className="text-red-500 text-sm">{error}</span>}
      </div>

      {toDelete && (
        <ModalConfirmation
          title="Excluir grupo?"
          description={`O grupo “${toDelete.name}” será excluído.`}
          yesText="Excluir"
          handleYes={handleDelete}
          handleNo={() => setToDelete(null)}
          handleClose={() => setToDelete(null)}
        />
      )}
    </Modal>
  );
}

export default MuscleGroupsModal;
