import type { ReactNode } from "react";

/** Native pass-through: only the web build reports runtime errors to the Lovable editor. */
export function LovablePreviewErrorReporter({ children }: { children: ReactNode }) {
  return children;
}
