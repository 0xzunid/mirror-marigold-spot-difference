// Mirror & Marigold — level catalogue.
// Panel-local coordinates: every picture is painted into a 576x452 box, and
// each difference names the centre of the changed detail plus a generous
// click radius, so a tap anywhere on the object counts.
export const PANEL_W = 576;
export const PANEL_H = 452;

export const DIFFICULTIES = {
  casual:  { label: 'Casual',  timeScale: 1.6, hints: 5, radiusScale: 1.25, mistakeSeconds: 0 },
  classic: { label: 'Classic', timeScale: 1.0, hints: 3, radiusScale: 1.0,  mistakeSeconds: 5 },
  expert:  { label: 'Expert',  timeScale: 0.7, hints: 1, radiusScale: 0.78, mistakeSeconds: 10 },
};

const d = (x, y, r, label) => ({ x, y, r, label });

export const LEVELS = [
  {
    id: 'garden', title: 'Marigold Cottage', place: 'Chapter I · The Garden Gate',
    blurb: 'A cottage, a cat, and eight small betrayals of the eye.',
    time: 170, palette: ['#ffd98a', '#7ec850', '#e4572e'],
    diffs: [
      d(492, 72, 40, 'The sun lost its rays'),
      d(220, 62, 36, 'An extra curl of chimney smoke'),
      d(288, 172, 32, 'The round window changed its curtain'),
      d(288, 292, 30, 'The door wreath vanished'),
      d(96, 338, 34, 'The fence cat slipped away'),
      d(486, 326, 36, 'One sunflower blushed pink'),
      d(424, 392, 32, 'The watering can changed colour'),
      d(84, 146, 32, 'A bird left the apple branch'),
    ],
  },
  {
    id: 'harbour', title: 'Lantern Harbour', place: 'Chapter II · Dusk Water',
    blurb: 'Boats, buoys and a lighthouse with a secret.',
    time: 180, palette: ['#ffb26b', '#2a6f97', '#f4f1de'],
    diffs: [
      d(96, 104, 36, 'The lighthouse lamp went dark'),
      d(520, 66, 34, 'The crescent moon turned around'),
      d(252, 84, 32, 'A gull joined the flock'),
      d(432, 96, 32, 'The mast flag changed colour'),
      d(388, 212, 38, 'The sail lost its star'),
      d(150, 332, 32, 'A cabin window lit up'),
      d(512, 356, 34, 'The buoy changed its stripes'),
      d(302, 384, 36, 'A fish stopped leaping'),
    ],
  },
  {
    id: 'market', title: 'The Night Market', place: 'Chapter III · Lantern Row',
    blurb: 'Spice jars, paper lanterns and one very patient cat.',
    time: 185, palette: ['#ffcf56', '#7b2d8b', '#ef476f'],
    diffs: [
      d(108, 118, 36, 'A lantern changed colour'),
      d(288, 84, 40, 'The stall sign swapped its moon for a sun'),
      d(528, 60, 32, 'One string bulb went out'),
      d(398, 186, 40, 'An awning stripe changed colour'),
      d(196, 292, 40, 'The middle spice jar changed'),
      d(522, 252, 36, 'The poster picture changed'),
      d(332, 368, 40, 'Apples became oranges'),
      d(470, 394, 36, 'The market cat wandered off'),
    ],
  },
  {
    id: 'observatory', title: 'Aurora Observatory', place: 'Chapter IV · The Cold Hill',
    blurb: 'Snow, starlight and a telescope pointed at trouble.',
    time: 190, palette: ['#a8dadc', '#1d3557', '#80ffdb'],
    diffs: [
      d(84, 72, 36, 'The moon changed phase'),
      d(470, 72, 40, 'A bright star appeared'),
      d(322, 174, 34, 'The telescope lens changed colour'),
      d(196, 228, 36, 'The dome window lit up'),
      d(84, 288, 34, 'An owl left the pine'),
      d(455, 330, 34, 'The cabin window went dark'),
      d(350, 404, 36, 'The sled changed colour'),
      d(522, 388, 34, 'The snowman lost its scarf'),
    ],
  },
  {
    id: 'reef', title: 'The Coral Post Office', place: 'Chapter V · Under the Lagoon',
    blurb: 'Turtles deliver the mail here. Something is off.',
    time: 195, palette: ['#48cae4', '#ff70a6', '#ffd670'],
    diffs: [
      d(468, 108, 36, 'The baby turtle swam away'),
      d(150, 180, 36, 'The clownfish lost a stripe'),
      d(522, 212, 38, 'A jellyfish drifted off'),
      d(392, 150, 34, 'Extra bubbles rose'),
      d(92, 368, 42, 'A coral arm changed colour'),
      d(190, 404, 36, 'The shell opened on a pearl'),
      d(292, 392, 40, 'The chest lost its gem'),
      d(500, 406, 34, 'The starfish changed colour'),
    ],
  },
  {
    id: 'bakery', title: 'The Midnight Bakery', place: 'Chapter VI · Warm Windows',
    blurb: 'Cherries, cookies and a clock that cannot be trusted.',
    time: 200, palette: ['#f7c59f', '#8c4a2f', '#ffe8d6'],
    diffs: [
      d(288, 92, 40, 'The clock hands moved'),
      d(110, 110, 38, 'The shop sign changed its pastry'),
      d(500, 170, 38, 'The window cat disappeared'),
      d(374, 200, 36, 'A bunting flag changed colour'),
      d(170, 282, 40, 'A cherry left the cake'),
      d(430, 286, 38, 'Cookies vanished from the jar'),
      d(84, 388, 36, 'The plant bloomed'),
      d(368, 338, 38, 'A loaf left the shelf'),
    ],
  },
];
