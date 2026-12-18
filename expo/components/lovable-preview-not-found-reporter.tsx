export type NotFoundReporterProps = {
  postToEditor: (envelope: { type: string; payload?: unknown }) => void;
};

/** The not-found report is for Quick view only; a phone has no editor to tell. */
export function LovablePreviewNotFoundReporter(_props: NotFoundReporterProps) {
  return null;
}
