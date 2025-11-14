import type { HTMLAttributes, PropsWithChildren } from "react";

type CardProps = PropsWithChildren<HTMLAttributes<HTMLDivElement>>;

const Card = ({ className = "", children, ...rest }: CardProps) => {
  return (
    <div
      className={`rounded-2xl border border-white/60 bg-white/90 backdrop-blur-sm p-6 shadow-soft-card hover:shadow-lg hover:-translate-y-1 transition ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Card;
