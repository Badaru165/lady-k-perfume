// Express may describe a URL part as text or as a list of texts.
// We always want a single piece of text.
export function param(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}