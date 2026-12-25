import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "brand" | "inverse" | "outline" | "outlineInverse" | "whatsapp" | "ghost";
type ButtonSize = "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  brand:
    "btn-metal btn-metal-brand bg-brand text-brand-foreground border border-brand font-semibold",
  inverse:
    "btn-metal btn-metal-inverse bg-inverse text-inverse-ink border border-inverse font-semibold",
  outline:
    "btn-metal btn-metal-outline bg-surface text-ink border border-ink/55 font-semibold",
  outlineInverse:
    "btn-metal btn-metal-outline-inverse bg-inverse/35 text-inverse-ink border border-inverse-ink/50 font-semibold",
  whatsapp:
    "btn-metal btn-metal-whatsapp text-[#15803d] border border-[#15803d]/40 font-semibold",
  ghost:
    "bg-transparent text-ink border border-transparent hover:border-line hover:bg-surface font-medium transition-colors duration-200",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-2.5 text-sm",
  lg: "min-h-13 px-6 py-3.5 text-base",
};

const BASE_CLASSES =
  "group inline-flex items-center justify-center gap-2 rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap";

export function buttonClasses(
  variant: ButtonVariant = "brand",
  size: ButtonSize = "md",
  className = "",
) {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "brand",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function LinkButton({
  variant = "brand",
  size = "md",
  className = "",
  children,
  ...props
}: LinkButtonProps) {
  return (
    <a
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {children}
    </a>
  );
}
