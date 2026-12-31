import type { Messages } from "../i18n/messages";

export interface GroupInput {
  id: number;
  /** Null until the user types a name, so the default follows the language. */
  name: string | null;
  people: string;
  rate: string;
}

export function defaultName(id: number, { defaults }: Messages) {
  if (id === 1) return defaults.first;
  return id === 2 ? defaults.second : defaults.other.replace("{n}", String(id));
}

/** Name to show for a group, even when the user emptied it. */
export function labelOf({ id, name }: GroupInput, index: number, t: Messages) {
  return (name ?? defaultName(id, t)).trim() || t.group + " " + String(index + 1);
}
