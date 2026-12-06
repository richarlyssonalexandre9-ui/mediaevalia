import type { InspectableDef } from '../../data/schema';

/**
 * IDs look like `<area>.<object>`: two or more lower-snake-case segments
 * separated by dots, e.g. `tavern_room.letter`, `tavern_hall.door_room_3`.
 */
export const INSPECTABLE_ID_PATTERN = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;

export class InspectableIdError extends Error {
  override name = 'InspectableIdError';
}

export const isValidInspectableId = (id: string): boolean => INSPECTABLE_ID_PATTERN.test(id);

export interface InspectionResult {
  def: InspectableDef;
  paragraphs: string[];
  timesInspected: number;
}

/**
 * Single source of truth for inspectable objects, indexed by their unique ID.
 *
 * - Every inspectable has exactly one entry; registering an ID twice throws.
 * - IDs are validated against {@link INSPECTABLE_ID_PATTERN}.
 * - Per-ID runtime state (how many times it was inspected) lives here too, so
 *   quests, dialogue and saves can query it by ID later.
 */
export class InspectableRegistry {
  private readonly defs = new Map<string, InspectableDef>();
  private readonly inspectCounts = new Map<string, number>();

  constructor(defs: Iterable<InspectableDef> = []) {
    for (const def of defs) this.register(def);
  }

  register(def: InspectableDef): void {
    if (!isValidInspectableId(def.id)) {
      throw new InspectableIdError(
        `Invalid inspectable ID "${def.id}". Expected "<area>.<object>" in lower_snake_case.`,
      );
    }
    if (this.defs.has(def.id)) {
      throw new InspectableIdError(`Duplicate inspectable ID "${def.id}".`);
    }
    if (def.name.trim() === '' || def.text.length === 0) {
      throw new InspectableIdError(`Inspectable "${def.id}" needs a name and at least one paragraph.`);
    }
    this.defs.set(def.id, def);
    this.inspectCounts.set(def.id, 0);
  }

  has(id: string): boolean {
    return this.defs.has(id);
  }

  /** Returns the definition or throws: unknown IDs are always a bug. */
  get(id: string): InspectableDef {
    const def = this.defs.get(id);
    if (!def) throw new InspectableIdError(`Unknown inspectable ID "${id}".`);
    return def;
  }

  ids(): string[] {
    return [...this.defs.keys()];
  }

  timesInspected(id: string): number {
    this.get(id);
    return this.inspectCounts.get(id) ?? 0;
  }

  /** Records an inspection and returns the text to show for it. */
  inspect(id: string): InspectionResult {
    const def = this.get(id);
    const timesInspected = (this.inspectCounts.get(id) ?? 0) + 1;
    this.inspectCounts.set(id, timesInspected);
    const paragraphs = timesInspected > 1 && def.repeatText ? def.repeatText : def.text;
    return { def, paragraphs, timesInspected };
  }

  /** Plain snapshot of the per-ID state, ready to be saved. */
  serializeState(): Record<string, { timesInspected: number }> {
    const out: Record<string, { timesInspected: number }> = {};
    for (const [id, count] of this.inspectCounts) if (count > 0) out[id] = { timesInspected: count };
    return out;
  }

  restoreState(state: Record<string, { timesInspected: number }>): void {
    for (const [id, entry] of Object.entries(state)) {
      if (this.defs.has(id)) this.inspectCounts.set(id, entry.timesInspected);
    }
  }
}
