import { useState } from "react";
import { Dumbbell, X } from "lucide-react";
import Modal from "./ui/Modal";

const sizes = {
  sm: "w-10 h-10 min-w-10",
  md: "w-12 h-12 min-w-12",
  lg: "w-20 h-20 min-w-20",
};

// Miniatura da imagem/GIF do exercício. Tocar abre a imagem em tamanho maior.
function ExerciseThumbnail({ imageUrl, name, size = "md" }) {
  const [brokenUrl, setBrokenUrl] = useState(null);
  const [open, setOpen] = useState(false);

  const hasImage = !!imageUrl && brokenUrl !== imageUrl;
  const box = `${sizes[size]} rounded-xl border border-zinc-700 overflow-hidden flex items-center justify-center bg-zinc-900`;

  if (!hasImage) {
    return (
      <div className={box}>
        <Dumbbell className="w-1/2 h-1/2 text-[#FFCC00]/60" />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        className={`${box} cursor-pointer hover:border-[#FFCC00]/60`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Ver imagem de ${name}`}
      >
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setBrokenUrl(imageUrl)}
        />
      </button>

      {open && (
        <Modal handleClose={() => setOpen(false)}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-white font-semibold truncate">{name}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-white/60 hover:text-white cursor-pointer"
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={imageUrl}
              alt={name}
              className="w-full max-h-[70vh] object-contain rounded-xl"
            />
          </div>
        </Modal>
      )}
    </>
  );
}

export default ExerciseThumbnail;
