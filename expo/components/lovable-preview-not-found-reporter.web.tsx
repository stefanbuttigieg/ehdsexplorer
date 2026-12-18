import { useSegments } from "expo-router";
import { useEffect } from "react";

import type { NotFoundReporterProps } from "./lovable-preview-not-found-reporter";

/**
 * Tells the Lovable editor whether Quick view shows the not-found screen.
 *
 * Expo Router keeps that screen after Fast Refresh delivers the missing route
 * file, so the editor reloads Quick view when the agent's turn ends.
 */
export function LovablePreviewNotFoundReporter({ postToEditor }: NotFoundReporterProps) {
  const segments: string[] = useSegments();
  const notFound = segments.includes("+not-found");

  useEffect(() => {
    if (__DEV__) postToEditor({ type: "PREVIEW_ROUTE_NOT_FOUND_CHANGED", payload: { notFound } });
  }, [notFound, postToEditor]);

  return null;
}
