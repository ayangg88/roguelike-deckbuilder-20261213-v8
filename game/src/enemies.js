/* enemies.js — the Sugar Sky bestiary: 14 regular foes, 2 elites, and the
   two-phase Storm King. Every foe telegraphs its next move in plain words
   ("Attacks for 11", "Applies 3 Soak", "Gains 12 Block") so a run is a
   puzzle you can read, never a dice roll you suffer. */
'use strict';
window.BB = window.BB || {};
/* intent kinds: attack v | multi v x hits | block v | soak v | weak v |
   vuln v | buff v (Strength) | summon | heal v | charge (next attack bigger) */
function E(id, name, art, hp, tier, moves, blurb) {
  return { id, name, art, hp, tier, moves, blurb };
}
BB.ENEMIES = [
  E('stormkite', 'Storm Kite', 'stormkite', 46, 1,
    [{ t: 'attack', v: 11 }, { t: 'attack', v: 8 }, { t: 'buff', v: 2 }, { t: 'attack', v: 13 }],
    'A festival kite possessed by weather. It dives, it preens, it dives harder.'),
  E('raincloud', 'Grumpy Raincloud', 'raincloud', 52, 1,
    [{ t: 'soak', v: 3 }, { t: 'attack', v: 9 }, { t: 'block', v: 12 }, { t: 'attack', v: 12 }],
    'It has been raining on parades since before there were parades.'),
  E('teapot', 'Brass Teapot Imp', 'teapot', 44, 1,
    [{ t: 'block', v: 12 }, { t: 'attack', v: 10 }, { t: 'heal', v: 8 }, { t: 'attack', v: 14 }],
    'Brews trouble at a rolling boil. Politely. With biscuits.'),
  E('sparrow', 'Sparrow Bandit', 'sparrow', 38, 1,
    [{ t: 'multi', v: 4, hits: 2 }, { t: 'attack', v: 9 }, { t: 'multi', v: 3, hits: 3 }],
    'Steals crumbs, then the whole picnic, then the concept of lunch.'),
  E('balloonimp', 'Balloon Imp', 'balloonimp', 40, 1,
    [{ t: 'attack', v: 8 }, { t: 'buff', v: 3 }, { t: 'multi', v: 5, hits: 2 }],
    'Inflated ego, literal balloon. POP marks love him.'),
  E('umbrella', 'Umbrella Revenant', 'umbrella', 50, 1,
    [{ t: 'block', v: 14 }, { t: 'attack', v: 11 }, { t: 'soak', v: 2 }, { t: 'attack', v: 13 }],
    'Left on a train in 1897. Still furious. Still waterproof.'),
  E('gustkite', 'Zephyr Kite', 'gustkite', 42, 2,
    [{ t: 'attack', v: 12 }, { t: 'weak', v: 2 }, { t: 'multi', v: 6, hits: 2 }, { t: 'attack', v: 15 }],
    'Faster than gossip, twice as cutting.'),
  E('snowcloud', 'Snowglobe Cloud', 'snowcloud', 58, 2,
    [{ t: 'soak', v: 3 }, { t: 'block', v: 16 }, { t: 'attack', v: 14 }, { t: 'vuln', v: 2 }],
    'Somebody shook the sky. It has opinions about that.'),
  E('penguin', 'Penguin Sky-Pirate', 'penguin', 56, 2,
    [{ t: 'attack', v: 13 }, { t: 'multi', v: 5, hits: 3 }, { t: 'block', v: 12 }, { t: 'attack', v: 16 }],
    'Flightless, fearless, and extremely well dressed for altitude.'),
  E('jelly', 'Jellyfish Duchess', 'jelly', 54, 2,
    [{ t: 'vuln', v: 2 }, { t: 'attack', v: 13 }, { t: 'soak', v: 3 }, { t: 'multi', v: 6, hits: 2 }],
    'Her court drifts. Her sting does not.'),
  E('lantern', 'Lantern Wraith', 'lantern', 48, 2,
    [{ t: 'buff', v: 3 }, { t: 'attack', v: 15 }, { t: 'attack', v: 11 }, { t: 'heal', v: 10 }],
    'It lights the way. The way is down.'),
  E('candyimp', 'Candyfloss Imp', 'candyimp', 46, 2,
    [{ t: 'multi', v: 4, hits: 3 }, { t: 'buff', v: 2 }, { t: 'attack', v: 14 }],
    'Ninety percent sugar, ten percent menace, one hundred percent sticky.'),
  E('sunimp', 'Sunspot Imp', 'sunimp', 62, 3,
    [{ t: 'attack', v: 16 }, { t: 'charge' }, { t: 'attack', v: 22 }, { t: 'weak', v: 2 }],
    'A blemish on the sun with a grudge and excellent sunglasses.'),
  E('moonmoth', 'Moonmoth Oracle', 'moonmoth', 60, 3,
    [{ t: 'vuln', v: 2 }, { t: 'multi', v: 7, hits: 2 }, { t: 'soak', v: 4 }, { t: 'attack', v: 17 }],
    'She has seen your future. She is giggling.'),
  /* elites */
  E('whale', 'Sky Whale Matriarch', 'whale', 118, 'elite',
    [{ t: 'attack', v: 17 }, { t: 'block', v: 20 }, { t: 'multi', v: 8, hits: 2 }, { t: 'soak', v: 4 }, { t: 'attack', v: 21 }],
    'An ocean that learned to fly and chose violence.'),
  E('cannon', 'Confetti Cannon Golem', 'cannon', 108, 'elite',
    [{ t: 'multi', v: 5, hits: 3 }, { t: 'charge' }, { t: 'attack', v: 24 }, { t: 'block', v: 18 }],
    'Built for celebrations. Recalibrated for sieges.'),
  /* the boss */
  E('stormking', 'THE STORM KING', 'stormking', 230, 'boss',
    [{ t: 'attack', v: 16 }, { t: 'soak', v: 4 }, { t: 'multi', v: 8, hits: 3 }, { t: 'block', v: 24 }, { t: 'attack', v: 20 }],
    'Crowned in lightning, robed in rain. At half HP he rages: 14 x 3. The Sugar Sky ends where he begins.'),
  E('dragon', 'Puff, the Sky Dragon', 'dragon', 96, 'elite',
    [{ t: 'attack', v: 15 }, { t: 'buff', v: 3 }, { t: 'multi', v: 7, hits: 2 }, { t: 'heal', v: 12 }],
    'Mostly marshmallow. The rest is fire. A secret third elite.')
];
BB.ENEMY_BY_ID = {};
BB.ENEMIES.forEach(e => { BB.ENEMY_BY_ID[e.id] = e; });
/* Phase-two move set: the Storm King stops toying with you. */
BB.BOSS_PHASE2 = [
  { t: 'multi', v: 14, hits: 3 }, { t: 'attack', v: 24 }, { t: 'buff', v: 4 },
  { t: 'multi', v: 11, hits: 3 }, { t: 'soak', v: 5 }, { t: 'attack', v: 28 }
];
/* Encounter tables by floor band. Groups of 1-3, scaled in combat.js. */
BB.ENCOUNTERS = {
  early: [['stormkite'], ['raincloud'], ['teapot', 'sparrow'], ['balloonimp', 'sparrow'],
    ['umbrella'], ['raincloud', 'balloonimp'], ['stormkite', 'teapot']],
  mid: [['gustkite', 'raincloud'], ['snowcloud'], ['penguin'], ['jelly', 'balloonimp'],
    ['lantern'], ['candyimp', 'sparrow'], ['gustkite', 'teapot', 'sparrow']],
  late: [['sunimp'], ['moonmoth'], ['penguin', 'jelly'], ['snowcloud', 'lantern'],
    ['sunimp', 'candyimp'], ['moonmoth', 'gustkite'], ['jelly', 'jelly']],
  elite: [['whale'], ['cannon'], ['dragon']]
};
BB.encounterFor = function (floor, kind, rng) {
  if (kind === 'boss') return ['stormking'];
  if (kind === 'elite') {
    const t = BB.ENCOUNTERS.elite;
    return t[Math.floor(rng() * t.length)].slice();
  }
  const band = floor <= 4 ? 'early' : floor <= 8 ? 'mid' : 'late';
  const t = BB.ENCOUNTERS[band];
  return t[Math.floor(rng() * t.length)].slice();
};
/* The giant white intent pill, in plain words a screenshot can read. */
BB.intentText = function (move, foe) {
  const str = foe && foe.str ? foe.str : 0;
  switch (move.t) {
    case 'attack': return { label: 'Attacks for ' + (move.v + str), cls: '' };
    case 'multi': return { label: 'Attacks ' + (move.v + str) + ' x ' + move.hits, cls: '' };
    case 'block': return { label: 'Gains ' + move.v + ' Block', cls: 'buff' };
    case 'soak': return { label: 'Applies ' + move.v + ' Soak', cls: 'debuff' };
    case 'weak': return { label: 'Applies ' + move.v + ' Weak', cls: 'debuff' };
    case 'vuln': return { label: 'Applies ' + move.v + ' Vulnerable', cls: 'debuff' };
    case 'buff': return { label: 'Gains ' + move.v + ' Strength', cls: 'buff' };
    case 'heal': return { label: 'Heals ' + move.v + ' HP', cls: 'buff' };
    case 'charge': return { label: 'Charging up\u2026', cls: 'buff' };
    default: return { label: 'Stares at you', cls: 'buff' };
  }
};
BB.intentIcon = function (move) {
  return { attack: '\u2694', multi: '\u2694', block: '\u26E8', soak: '\u2602', weak: '\u2193',
    vuln: '\u25CE', buff: '\u2191', heal: '\u2764', charge: '\u2605' }[move.t] || '\u2605';
};
