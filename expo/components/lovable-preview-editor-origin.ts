// Same editor origins lovable.js trusts (script_tag/src/utils.ts); a parent is
// not trusted merely for being the parent.
export const EDITOR_ORIGINS = ["https://lovable.dev", "https://beta.lovable.dev", "https://gptengineer.app"];
const EDITOR_ORIGIN_PATTERNS = [
  /^https:\/\/[a-z0-9-]+\.beta\.lovable\.dev$/,
  /^https:\/\/[a-z0-9-]+\.dwl\.lovable\.dev$/,
  /^https:\/\/[a-z0-9-]+\.sandcastle\.lovable\.net$/,
  /^http:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/,
];

export function isEditorOrigin(origin: string): boolean {
  return EDITOR_ORIGINS.includes(origin) || EDITOR_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));
}
