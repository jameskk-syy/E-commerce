"use client";

import { IconType } from "react-icons";

interface CategoryInputProps {
  selected?: boolean;
  label: string;
  icon: IconType;
  onClick: (value: string) => void;
}

const CategoryInput: React.FC<CategoryInputProps> = ({
  selected,
  label,
  icon: Icon,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={() => onClick(label)}
      aria-pressed={!!selected}
      className={`w-full rounded-xl border-2 p-2 sm:p-4 flex flex-col items-center gap-1 sm:gap-3 text-center hover:border-ink-muted transition cursor-pointer ${
        selected ? "border-brand bg-brand-50 text-brand-800" : "border-surface-line text-ink"
      }`}
    >
      <Icon className="text-xl sm:text-[30px]" aria-hidden="true" />
      <span className="text-[11px] sm:text-sm font-semibold leading-tight">{label}</span>
    </button>
  );
};

export default CategoryInput; 