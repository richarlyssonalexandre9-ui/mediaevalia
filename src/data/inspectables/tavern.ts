import type { InspectableDef } from '../schema';
import { tavernGroundFloorInspectables } from './tavernGroundFloor';
import { tavernUpstairsInspectables } from './tavernUpstairs';

/** Every inspectable of the Crooked Lantern, both floors. */
export const tavernInspectables: InspectableDef[] = [...tavernUpstairsInspectables, ...tavernGroundFloorInspectables];
