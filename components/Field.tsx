"use client";

import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
} from "react";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
  containerClassName?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  {
    label,
    error,
    hint,
    trailing,
    containerClassName = "",
    className = "",
    ...rest
  },
  ref
) {
  const reactId = useId();
  const inputId = `f-${reactId}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy =
    [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={containerClassName}>
      <label
        htmlFor={inputId}
        className="eyebrow mb-2 flex items-center justify-between"
      >
        <span>{label}</span>
        {hint && !error ? (
          <span id={hintId} className="text-ink-faint normal-case tracking-normal text-[11px] font-sans">
            {hint}
          </span>
        ) : null}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={[
            "focus-ring w-full bg-transparent border-b text-ink placeholder:text-ink-faint/70",
            "py-3 pr-12 text-[17px] tracking-tight",
            "transition-colors duration-200",
            error
              ? "border-coral/70"
              : "border-line/80 hover:border-line-strong",
            className,
          ].join(" ")}
          {...rest}
        />
        {trailing ? (
          <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {trailing}
          </div>
        ) : null}
      </div>
      <div className="min-h-[20px] mt-1.5 text-[12px] leading-snug">
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-coral/90 font-medium animate-fade-in"
          >
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
});
