/**
 * Inspectable text for the upstairs of the Crooked Lantern.
 *
 * Every entry is keyed by a unique, permanent ID (`<area>.<object>`). Levels
 * place objects by referencing these IDs; saves and quest flags will refer to
 * them too, so never rename an ID once it is in use — add a new one instead.
 *
 * All player-facing text is English, in the voice of a medieval high-fantasy
 * world (see "Cenário e tom" in CLAUDE.md). The story beats are placeholders
 * and can be rewritten freely (IDs stay).
 */
import type { InspectableDef } from '../schema';

export const tavernUpstairsInspectables: InspectableDef[] = [
  // ------------------------------------------------------------ the player's room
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
      "Inside: a spare shirt, a whetstone, and an oilcloth bundle. Even through the cloth you can feel the map's faint warmth, like a stone left in the sun.",
    ],
    repeatText: ['The bundle is still warm. Maps are not supposed to be warm.'],
  },
  {
    id: 'tavern_room.coffer',
    name: 'Linen Chest',
    text: [
      "The inn's linen chest, carved with running hounds. Spare blankets, and a sprig of rowan tucked into one corner.",
      'Rowan keeps the night-hags off a sleeper\'s chest. Or so the grandmothers say.',
    ],
  },
  {
    id: 'tavern_room.cloak',
    name: 'Cloak',
    text: ['Your travelling cloak hangs from a peg, still damp at the hem from the river crossing. It smells of rain and horse.'],
  },
  {
    id: 'tavern_room.basin',
    name: 'Basin and Ewer',
    text: [
      'A clay basin on a three-legged stool, and an ewer of water gone cold overnight.',
      'Your reflection looks more tired than you feel. For a moment, it blinks a little after you do.',
    ],
    repeatText: ['Your reflection blinks when you do. Exactly when you do. You are almost sure.'],
  },
  {
    id: 'tavern_room.window',
    name: 'Window',
    text: [
      'Rooftops crowd beneath the twin moons: one pale and full, the other small and red as an ember.',
      'Frost has crept into the corners of the leaded panes.',
    ],
  },
  {
    id: 'tavern_room.candle',
    name: 'Candle',
    text: ['A tallow candle, burned halfway down.', 'You do not remember lighting it.'],
    repeatText: ['The flame burns blue at its heart and leans toward the door, as if it were listening.'],
  },
  {
    id: 'tavern_room.letter',
    name: 'Letter',
    text: [
      'A folded letter, sealed with grey wax pressed with a rune you do not recognise. Your name is written on the front in a careful, unfamiliar hand.',
      '"The map stays with you. When the bells ring twelve, come down to the common room and ask for Maren. Trust no one who asks for it by name."',
      'It is not signed.',
    ],
    repeatText: ['"...ask for Maren. Trust no one who asks for it by name." You read it again anyway.'],
  },
  {
    id: 'tavern_room.door',
    name: 'Door',
    text: ['A heavy plank door with an iron latch. A stag is painted on the hallway side, faded to the colour of old blood.'],
  },

  // ------------------------------------------------------------ upstairs hallway
  {
    id: 'tavern_hall.door_room_1',
    name: 'Door',
    text: ['Locked. A boar is painted on the planks. Behind it, someone snores like a saw going through wet timber.'],
  },
  {
    id: 'tavern_hall.door_room_3',
    name: 'Door',
    text: ['Locked. The owl painted on this door has had its eyes scratched out. The room beyond is silent.'],
  },
  {
    id: 'tavern_hall.door_room_4',
    name: 'Door',
    text: [
      'Locked. A white swan is painted on the planks. Lavender oil and the soft scratch of a quill: someone inside is writing by candlelight.',
    ],
    repeatText: ['The scratching stopped when you tried the latch. It has not started again.'],
  },
  {
    id: 'tavern_hall.notice',
    name: 'House Rules',
    text: [
      'HOUSE RULES OF THE CROOKED LANTERN',
      'No blades drawn and no spells cast under this roof. Familiars sleep in the stable. Dwarves pay for the benches they break.',
      'Rooms by the night, coin in advance. No credit — not even for heroes.',
    ],
  },
  {
    id: 'tavern_hall.tapestry',
    name: 'Tapestry',
    text: [
      'A faded tapestry: a lighthouse on a black cliff, with a dragon coiled around its tower like a cat around a hearth.',
      'Most of the threads are dull with age, but the lamp at the top of the tower has been re-stitched in new gold. It glints even where no light falls on it.',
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
      'The stairs creak down to the common room. No fiddle, no voices — only the slow crackle of a fire.',
      'Too quiet, for a tavern at midnight.',
    ],
  },
];
