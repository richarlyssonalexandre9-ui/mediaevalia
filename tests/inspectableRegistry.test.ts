import { describe, expect, it } from 'vitest';
import type { InspectableDef } from '../src/data/schema';
import {
  InspectableIdError,
  InspectableRegistry,
  isValidInspectableId,
} from '../src/logic/interaction/InspectableRegistry';

const letter: InspectableDef = {
  id: 'test_room.letter',
  name: 'Letter',
  text: ['First read.'],
  repeatText: ['Read again.'],
};

describe('InspectableRegistry', () => {
  it('accepts only <area>.<object> lower_snake_case IDs', () => {
    expect(isValidInspectableId('tavern_room.letter')).toBe(true);
    expect(isValidInspectableId('tavern_hall.door_room_3')).toBe(true);
    expect(isValidInspectableId('a.b.c')).toBe(true);
    expect(isValidInspectableId('letter')).toBe(false);
    expect(isValidInspectableId('Tavern.Letter')).toBe(false);
    expect(isValidInspectableId('tavern-room.letter')).toBe(false);
    expect(isValidInspectableId('tavern_room.')).toBe(false);
    expect(isValidInspectableId('1room.letter')).toBe(false);
  });

  it('rejects duplicate and malformed IDs', () => {
    const registry = new InspectableRegistry([letter]);
    expect(() => registry.register({ ...letter })).toThrow(InspectableIdError);
    expect(() => registry.register({ ...letter, id: 'Letter' })).toThrow(/Invalid inspectable ID/);
  });

  it('rejects entries without a name or text', () => {
    const registry = new InspectableRegistry();
    expect(() => registry.register({ id: 'x.y', name: ' ', text: ['a'] })).toThrow();
    expect(() => registry.register({ id: 'x.z', name: 'Z', text: [] })).toThrow();
  });

  it('throws on unknown IDs instead of returning undefined', () => {
    const registry = new InspectableRegistry([letter]);
    expect(registry.has('test_room.nothing')).toBe(false);
    expect(() => registry.get('test_room.nothing')).toThrow(/Unknown inspectable ID/);
  });

  it('counts inspections per ID and switches to the repeat text', () => {
    const registry = new InspectableRegistry([letter, { id: 'test_room.bed', name: 'Bed', text: ['Soft.'] }]);
    expect(registry.inspect('test_room.letter').paragraphs).toEqual(['First read.']);
    expect(registry.inspect('test_room.letter').paragraphs).toEqual(['Read again.']);
    expect(registry.inspect('test_room.bed').paragraphs).toEqual(['Soft.']);
    expect(registry.inspect('test_room.bed').paragraphs).toEqual(['Soft.']);
    expect(registry.timesInspected('test_room.letter')).toBe(2);
  });

  it('serialises and restores per-ID state', () => {
    const registry = new InspectableRegistry([letter]);
    registry.inspect('test_room.letter');
    const saved = registry.serializeState();
    expect(saved).toEqual({ 'test_room.letter': { timesInspected: 1 } });

    const restored = new InspectableRegistry([letter]);
    restored.restoreState(saved);
    expect(restored.inspect('test_room.letter').paragraphs).toEqual(['Read again.']);
  });
});
