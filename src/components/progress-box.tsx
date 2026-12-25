import type { ReactNode } from "react";

/** One of the boxes of "My progress". */
export function ProgressBox({ children }: { children: ReactNode }) {
  return (
    // Less padding on a narrow screen, where large text needs the room.
    <section className="min-w-0 rounded-2xl border-2 border-line bg-card p-[min(1.25rem,5vw)] wrap-break-word">
      {children}
    </section>
  );
}
