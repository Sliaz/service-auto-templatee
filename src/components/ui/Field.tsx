import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}

export function Field({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-ink"
      >
        {label}
        {required ? (
          <span
            aria-hidden="true"
            className="ml-0.5 text-ink-muted"
          >
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-sm font-medium text-danger"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="text-xs text-ink-muted"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const INPUT_CLASSES =
  "min-h-11 w-full rounded border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-ink focus:outline-none aria-[invalid=true]:border-danger";
