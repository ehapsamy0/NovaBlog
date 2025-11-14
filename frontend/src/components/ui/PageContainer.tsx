import type { PropsWithChildren } from "react";

type PageContainerProps = PropsWithChildren<{
  className?: string;
}>;

const PageContainer = ({ children, className = "" }: PageContainerProps) => {
  return (
    <div
      className={`mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10 animate-fade-in-up ${className}`}
    >
      {children}
    </div>
  );
};

export default PageContainer;
