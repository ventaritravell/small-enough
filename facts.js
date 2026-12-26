// The words behind the buttons. Sources are listed at the bottom of index.html.
export const FIRSTS = {
  ball: { name: "1869, a billiard ball", fact: "An inventor found celluloid. It was made from plants, not oil." },
  phone: { name: "1907, Bakelite", fact: "The first plastic made entirely by people. It didn't melt or carry electricity, so it went into telephones, plugs and radios." },
  stocking: { name: "1930s, nylon", fact: "Thread without silkworms. It became stockings, then toothbrushes and parachutes." },
};
// millions of tonnes of plastic made in a year. Years in between are drawn as a straight line
export const MADE = [[1950, 2], [1960, 8], [1970, 35], [1980, 70], [1990, 120], [2000, 213], [2010, 313], [2019, 460]];
export const WEAR = {
  tyre: { name: "Tyres", fact: "Every corner and every stop grinds rubber into dust. Tyres are part plastic, and rain washes the dust into rivers." },
  shirt: { name: "Clothes", fact: "Every wash pulls threads loose, thinner than a hair. The drain takes them." },
  ship: { name: "Paint", fact: "Paint has plastic in it. It flakes off ships, walls and road lines." },
  bottle: { name: "Bottles", fact: "Twist the cap, squeeze it, leave it in a hot car. Little pieces end up in the water." },
};
export const PLACES = {
  mountain: { name: "Mountains", fact: "Wind carries it and snow brings it down. In the Pyrenees, 365 pieces landed on each square metre every day." },
  wheat: { name: "Fields", fact: "Sludge from water treatment is spread on farms. In lab tests, wheat and lettuce took the tiniest pieces up through their roots." },
  fish: { name: "The sea", fact: "Plankton eat it by mistake. Fish eat the plankton. We eat the fish." },
  amphipod: { name: "The deepest trench", fact: "Nearly 11 km down in the Mariana Trench, animals like this one already had plastic inside them." },
};
// sure: how solid the finding is, from 1 to 3
export const FOUND = {
  gut: { name: "Gut", sure: 3, word: "Solid", fact: "You swallow it, and more than 90% is thought to leave again." },
  blood: { name: "Blood", sure: 2, word: "Early", fact: "Found in 17 of 22 people in a small 2022 study." },
  lungs: { name: "Lungs", sure: 2, word: "Early", fact: "Found in 11 of 13 samples of lung tissue taken during surgery." },
  artery: { name: "Neck arteries", sure: 2, word: "Early, and worrying", fact: "Doctors looked at the clogged arteries of 257 people. Over half held plastic, and those people did worse afterwards. Nobody has shown the plastic was to blame." },
  placenta: { name: "Placenta", sure: 2, word: "Early", fact: "Found in 4 of the 6 placentas in the first study." },
  brain: { name: "Brain", sure: 1, word: "Disputed", fact: "A 2025 study reported a lot. Other scientists say fat in the brain can look like plastic in that test." },
};
