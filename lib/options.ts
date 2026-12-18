/** Turns labels, people and items into the options of a select. */

import type { ItemRef, PersonRef, User } from "@/types";
import { keysOf } from "./tracking";

export interface Option<Value extends string = string> {
  value: Value;
  label: string;
}

export function labelOptions<Key extends string>(
  record: Record<Key, string | { label: string }>,
): Option<Key>[] {
  return keysOf(record).map((key) => {
    const entry: string | { label: string } = record[key];
    return { value: key, label: typeof entry === "string" ? entry : entry.label };
  });
}

/** The team, plus the person chosen now if they have left since. */
export function personOptions(team: User[], none: string, current?: PersonRef | null): Option[] {
  const left = current && !team.some((person) => person.id === current.id);
  return [
    { value: "", label: none },
    ...team.map(({ id, name }) => ({ value: id, label: name })),
    ...(left ? [{ value: current.id, label: `${current.name} (left the team)` }] : []),
  ];
}

export function itemOptions<Item extends ItemRef>(
  items: Item[],
  code: (item: Item) => string,
  none: string,
): Option[] {
  return [
    { value: "", label: none },
    ...items.map((item) => ({ value: item.id, label: `${code(item)} ${item.title}` })),
  ];
}
