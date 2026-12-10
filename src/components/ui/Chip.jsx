function Chip({ children, selected = false, onClick, className = "" }) {
  const baseStyle =
    "whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors";
  const state = selected
    ? "bg-[#FFCC00] border-[#FFCC00] text-black"
    : "bg-zinc-900 border-zinc-700 text-white/70";

  if (!onClick) {
    return (
      <span className={`${baseStyle} ${state} ${className}`}>{children}</span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseStyle} ${state} cursor-pointer hover:border-[#FFCC00]/60 ${className}`}
    >
      {children}
    </button>
  );
}

export default Chip;
