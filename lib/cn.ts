export type ClassValue = string | false | null | undefined;

/**
 * Join conditional class names without adding a dependency.
 * Later classes are not merged, so avoid conflicting utilities in one call.
 */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(" ");
}
