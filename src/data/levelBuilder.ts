/**
 * Merges level sections (floors, staircases...) into one LevelDefinition.
 * Pure data helper: no three.js, no logic imports.
 */
import type { LevelDefinition, LevelSection } from './schema';

export type LevelHeader = Pick<LevelDefinition, 'id' | 'name' | 'spawn' | 'background'>;

export const buildLevel = (header: LevelHeader, sections: readonly LevelSection[]): LevelDefinition => ({
  ...header,
  solids: sections.flatMap((s) => s.solids ?? []),
  blockers: sections.flatMap((s) => s.blockers ?? []),
  doors: sections.flatMap((s) => s.doors ?? []),
  interactables: sections.flatMap((s) => s.interactables ?? []),
  lights: sections.flatMap((s) => s.lights ?? []),
});
