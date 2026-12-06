/**
 * Inspectable text for the ground floor (the common room) of the Crooked
 * Lantern. Same rules as the upstairs file: unique permanent IDs, English
 * text, medieval high-fantasy voice, placeholder story beats.
 */
import type { InspectableDef } from '../schema';

export const tavernGroundFloorInspectables: InspectableDef[] = [
  {
    id: 'tavern_common.hearth',
    name: 'Hearth',
    text: [
      'The fire has burned low: a few lazy flames over a bed of embers that pulse slowly, like something breathing.',
      'Among the coals, a salamander of living flame no longer than your finger lifts its head, considers you, and goes back to sleep. Every good tavern keeps one for luck.',
    ],
    repeatText: ['The salamander is curled tight in the embers. It does not look up this time.'],
  },
  {
    id: 'tavern_common.wyvern_skull',
    name: 'Wyvern Skull',
    text: [
      'The skull of a young wyvern, mounted above the mantel. The tips of its horns are scorched black.',
      'A brass plate beneath it reads: SLAIN BY NO ONE. IT CHOKED ON A PIE.',
    ],
  },
  {
    id: 'tavern_common.crooked_lantern',
    name: 'The Crooked Lantern',
    text: [
      'The lantern the tavern is named for hangs askew from its chain, as it always has. Inside, instead of a flame, a will-o\'-wisp drifts in slow circles.',
      'It turns toward you as you look at it. Wisps are drawn to those who are lost — or soon will be.',
    ],
  },
  {
    id: 'tavern_common.bar',
    name: 'Bar',
    text: [
      'Nobody behind the bar. A rag lies where it was dropped, still damp, and the coin box stands open and empty.',
      'Whoever kept the bar tonight left in a hurry.',
    ],
  },
  {
    id: 'tavern_common.tankard',
    name: 'Tankard',
    text: ['A pewter tankard of dwarven stout, barely touched. The foam has not even settled.'],
  },
  {
    id: 'tavern_common.bottles',
    name: 'Bottles',
    text: [
      'Elven summerwine in slender green bottles, a crock of dwarven firewater sealed with wax, and one dark bottle labelled only DO NOT.',
    ],
    repeatText: ['The DO NOT bottle has moved a finger\'s width to the left.'],
  },
  {
    id: 'tavern_common.kegs',
    name: 'Kegs',
    text: ['Three kegs on their cradles, chalk-marked STOUT, CIDER and — in a different hand — MINE.'],
  },
  {
    id: 'tavern_common.cellar_hatch',
    name: 'Cellar Hatch',
    text: [
      'A trapdoor bound in iron and chained shut. Fresh claw marks score the wood around the lock.',
      'They were made from the other side. Someone has chalked a warding rune across the chain.',
    ],
  },
  {
    id: 'tavern_common.notice_board',
    name: 'Notice Board',
    text: [
      "BOUNTY — forty crowns for word of the griffon egg stolen from the Baron's mews. Ask no questions; answer them.",
      'WANTED — a brave soul to clear the cellar of rats. (Not the big ones. The big ones are under contract.)',
      'Pinned beneath the others, half torn away: a charcoal sketch of a lighthouse.',
    ],
  },
  {
    id: 'tavern_common.lute',
    name: 'Lute',
    text: [
      'A bard\'s lute left on the table. Its strings are still faintly humming, though no one has touched it.',
      'Elven work, by the carving. No bard leaves an elven lute behind. Not willingly.',
    ],
  },
  {
    id: 'tavern_common.dice',
    name: 'Knucklebones',
    text: [
      'A game of knucklebones abandoned mid-throw: four little bones and a scatter of copper coins.',
      'Three bones show the crown. The fourth stands balanced on its point, perfectly still, as if someone had told it to wait.',
    ],
  },
  {
    id: 'tavern_common.shutters',
    name: 'Shutters',
    text: ['The shutters are latched from inside. Through the cracks, the street lies empty and silver under the twin moons.'],
  },
  {
    id: 'tavern_common.front_door',
    name: 'Front Door',
    text: [
      'Barred for the night with a beam of oak as thick as your arm.',
      'Outside, the town is asleep. Whatever brought you here, it begins inside these walls.',
    ],
  },
  {
    id: 'tavern_common.kitchen_door',
    name: 'Kitchen Door',
    text: ['Locked. Beyond it, the smell of onions and old fat — and a cat complaining loudly at something in the dark.'],
  },
];
