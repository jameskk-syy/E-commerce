"use client";

import React from "react";
import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";

interface InputProps {
  id: string;
  label: string;
  type?: string;
  disabled?: boolean;
  register: UseFormRegister<FieldValues>;
  required?: boolean;
  errors: FieldErrors;
}

const Input: React.FC<InputProps> = ({
  id,
  label,
  type,
  disabled,
  required,
  register,
  errors,
}) => {
  return (
    <div className="w-full relative">
      <input
        autoComplete="off"
        id={id}
        disabled={disabled}
        {...register(id, { required })}
        placeholder=""
        type={type}
        className={`
        peer
        w-full
        px-3
        pb-2
        pt-5
        sm:p-4
        sm:pt-6
        text-base
        outline-none
        bg-white
        border
        rounded-[10px]
        transition
        disabled:opacity-70
        disabled:cursor-not-allowed
        ${errors[id] ? "border-rose-400" : "border-surface-border"}
        ${errors[id] ? "focus:border-rose-400" : "focus:border-brand"}
        `}
      />
      <label
        htmlFor={id}
        className={`
          absolute
          cursor-text
          text-sm
          sm:text-base
          duration-150
          transform
          -translate-y-3
          top-4
          sm:top-5
          z-10
          origin-[0]
          left-3
          sm:left-4
          peer-placeholder-shown:scale-100
          peer-placeholder-shown:translate-y-0
          peer-focus:scale-75
          peer-focus:-translate-y-4
          ${errors[id] ? "text-rose-500" : "text-ink-muted"}
          
          `}
      >
        {label}
      </label>
    </div>
  );
};

export default Input;
