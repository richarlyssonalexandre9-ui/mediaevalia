/**
 * Inspectable text for the upstairs of the Crooked Lantern.
 *
 * Every entry is keyed by a unique, permanent ID (`<area>.<object>`). Levels
 * place objects by referencing these IDs; saves and quest flags will refer to
 * them too, so never rename an ID once it is in use — add a new one instead.
 *
 * All player-facing text is English. These texts are placeholders for the
 * opening of the story and can be rewritten freely (IDs stay).
 */
import type { InspectableDef } from '../schema';

export const tavernUpstairsInspectables: InspectableDef[] = [
  // ------------------------------------------------------------ Room II
  {
    id: 'tavern_room.bed',
    name: 'Bed',
    text: [
      'A narrow bed with a straw-stuffed mattress and a red wool blanket that smells faintly of woodsmoke.',
      'You slept better than you expected to. Better than you should have, with what you are carrying.',
    ],
    repeatText: ['The blanket is still rumpled where you left it.'],
  },
  {
    id: 'tavern_room.chest',
    name: 'Travel Chest',
    text: [
      'Your travel chest, iron-banded and scuffed from three weeks on the road.',
      'Inside: a spare shirt, a whetstone, and an oilcloth bundle. You do not need to unwrap it to know the map is still there.',
    ],
    repeatText: ['The oilcloth bundle has not moved. Good.'],
  },
  {
    id: 'tavern_room.wardrobe',
    name: 'Wardrobe',
    text: [
      'A tall oak wardrobe. One door sticks; the other swings open on a smell of cedar and old wool.',
      'Empty, apart from a single bent hanger.',
    ],
  },
  {
    id: 'tavern_room.washstand',
    name: 'Washstand',
    text: [
      'A chipped ceramic basin and a pitcher of water gone cold overnight.',
      'Your reflection in the water looks more tired than you feel.',
    ],
  },
  {
    id: 'tavern_room.window',
    name: 'Window',
    text: [
      'Rooftops crowd beneath a pale moon. Somewhere below, a dog barks, then thinks better of it.',
      'Frost has crept into the corners of the leaded panes.',
    ],
  },
  {
    id: 'tavern_room.candle',
    name: 'Candle',
    text: ['A tallow candle, burned halfway down.', 'You do not remember lighting it.'],
    repeatText: ['The flame leans toward the door, as if it were listening.'],
  },
  {
    id: 'tavern_room.letter',
    name: 'Letter',
    text: [
      'A folded letter, sealed with grey wax. Your name is written on the front in a careful, unfamiliar hand.',
      '"The map stays with you. When the bells ring twelve, come down to the common room and ask for Maren. Trust no one who asks for it by name."',
      'It is not signed.',
    ],
    repeatText: ['"...ask for Maren. Trust no one who asks for it by name." You read it again anyway.'],
  },
  {
    id: 'tavern_room.door',
    name: 'Door',
    text: ['A heavy plank door with an iron latch. It opens onto the upstairs hallway.'],
  },

  // ------------------------------------------------------------ Hallway
  {
    id: 'tavern_hall.door_room_1',
    name: 'Door',
    text: ['Locked. Behind it, someone snores like a saw going through wet timber.'],
  },
  {
    id: 'tavern_hall.door_room_3',
    name: 'Door',
    text: ['Locked. A brass numeral III hangs crooked from a single nail. The room beyond is silent.'],
  },
  {
    id: 'tavern_hall.door_room_4',
    name: 'Door',
    text: ['Locked. Lavender oil and the soft scratch of a quill: someone inside is writing by candlelight.'],
    repeatText: ['The scratching stopped when you tried the handle. It has not started again.'],
  },
  {
    id: 'tavern_hall.notice',
    name: 'Notice',
    text: [
      'HOUSE RULES OF THE CROOKED LANTERN',
      'No blades drawn under this roof. No fires in the rooms. No credit — no exceptions — no, not even for you.',
      'Rooms are paid by the night. Breakfast is paid by the plate.',
    ],
  },
  {
    id: 'tavern_hall.painting',
    name: 'Painting',
    text: [
      'A small oil painting of a lighthouse on a black cliff.',
      'The paint is cracked with age, but the lamp at the top has been retouched recently. It is brighter than anything else in the picture.',
    ],
  },
  {
    id: 'tavern_hall.vase',
    name: 'Dried Lavender',
    text: ['A clay jug of dried lavender, set out to fight the smell of ale drifting up from below. It is losing.'],
  },
  {
    id: 'tavern_hall.stairs',
    name: 'Stairs',
    text: [
      'The stairs creak down toward the common room. Firelight, a fiddle and the low tide of voices rise to meet you.',
      'Not yet. Whatever is waiting downstairs can wait a moment longer.',
    ],
  },
];
