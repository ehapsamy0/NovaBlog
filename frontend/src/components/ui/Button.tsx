import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const variantClassMap: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-gradient-to-r from-primary-500 via-primary-600 to-secondary hover:from-primary-400 hover:via-primary-600 hover:to-secondary text-white shadow-soft-card",
  secondary:
    "bg-white/90 text-primary-800 border border-primary/20 hover:bg-primary/10",
};

const Button = ({
  className = "",
  variant = "primary",
  children,
  ...rest
}: ButtonProps) => {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shadow-sm hover:-translate-y-0.5 ${variantClassMap[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
