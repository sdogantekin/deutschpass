import type { ReactNode } from "react";

export function PageHeading({ children }: { children: ReactNode }) {
  return <h1 className="text-3xl font-bold text-balance">{children}</h1>;
}
