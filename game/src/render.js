/* render.js — pure HTML builders for every screen. No state lives here:
   main.js passes the run state in, gets a string out, and binds clicks by
   data-action. The combat screen is composed like a storybook plate:
   captain huge at left, foes huge at right with giant intent pills, the
   GUST gauge as a banner strip, and a hand of big cream cards below. */
'use strict';
window.BB = window.BB || {};
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

BB.cardHTML = function (inst, opts) {
  opts = opts || {};
  const def = BB.cardDef(inst);
  const cls = ['card', def.type, def.rarity, opts.size || '',
    opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : ''].join(' ');
  const ribbon = def.type.toUpperCase() + ' \u00B7 ' + def.rarity.toUpperCase();
  return `<div class="${cls}" ${opts.action ? `data-action="${opts.action}" data-arg="${opts.arg}"` : ''}
      role="button" aria-label="${esc(BB.cardName(inst))}" title="${esc(def.name)}">
    <div class="costorb">${BB.cardCost(inst)}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ''}
    <div class="cardname">${esc(BB.cardName(inst))}</div>
    <div class="cardart">${BB.cardArtSVG(def)}</div>
    <div class="ribbon ${def.type}">${ribbon}</div>
    <div class="cardtext">${BB.cardText(inst)}</div>
  </div>`;
};
BB.topbarHTML = function (G) {
  const hpPct = Math.max(0, Math.round(100 * G.hp / G.maxhp));
  const relics = G.relics.map(id => {
    const r = BB.RELIC_BY_ID[id];
    return `<div class="relicicon" title="${esc(r.name)}: ${esc(r.text)}">${BB.iconSVG(r.icon)}</div>`;
  }).join('');
  return `<div id="topbar">
    <div class="logo">BALLOON BRIGADE<small>ROGUELIKE OF THE SUGAR SKY</small></div>
    <div class="hpwrap"><span class="heart">&#10084;</span>
      <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div>
      <div class="hptext">${G.hp} / ${G.maxhp} HP</div></div></div>
    <div class="pill"><span class="coin"></span>${G.gold} gold</div>
    <div class="pill">Floor ${Math.min(G.floor, 12)}/12</div>
    <div class="pill">Seed ${G.seed}</div>
    <div id="relicrow">${relics}</div>
    <div class="topbtn">
      <button class="tbtn" data-action="deck">Deck (${G.deck.length})</button>
      <button class="tbtn" data-action="mute">${BB.Audio.muted ? 'Sound: OFF' : 'Sound: ON'}</button>
      <button class="tbtn" data-action="newrun">New Run</button>
    </div>
  </div>`;
};
function chipsHTML(list) {
  const chips = list.filter(c => c[1] > 0)
    .map(c => `<span class="chip ${c[0]}">${c[2]} ${c[1]}</span>`).join('');
  return chips ? `<div class="chips">${chips}</div>` : '';
}
function floatersHTML(G, who) {
  return G.floaters.filter(f => f.who === who).map((f, i) =>
    `<div class="floater ${f.cls}" style="left:${36 + i * 9}%;top:${30 + i * 13}%">${esc(f.text)}</div>`).join('');
}
BB.combatHTML = function (G) {
  const C = G.combat;
  const heroChips = chipsHTML([
    ['block', C.playerBlock, '&#128737; Block'], ['str', C.str, 'Strength'],
    ['soak', C.soak, 'Soak'], ['weak', C.weak, 'Weak'], ['vuln', C.vuln, 'Vulnerable'],
    ['buff', C.powers.winds || 0, 'Trade Winds'], ['buff', C.powers.animal || 0, 'Balloon Animal'],
    ['buff', C.powers.updraft || 0, 'Updraft']
  ]);
  const living = C.foes.filter(f => f.hp > 0);
  const targetedIdx = (G.aimedFoe !== null && living.some(f => f.idx === G.aimedFoe))
    ? G.aimedFoe : (living[0] ? living[0].idx : -1);
  /* Counter banner: name the first attacking foe's intent and the exact
     counters in hand / on the gauges, so the plan reads at a glance. */
  const threat = living.find(f => f.intent.t === 'attack' || f.intent.t === 'multi') || living[0];
  let counterText = '';
  if (threat) {
    const sky = C.hand.find(inst => inst.id === 'skyward');
    const blockVal = (sky ? BB.cardFx(sky).block : 6) + C.gust;
    const counters = ['block with Skyward Guard (' + blockVal + ')'];
    if (threat.pop > 0) counters.push('burst its ' + threat.pop + ' POP for ' + (threat.pop * 6));
    counters.push(C.gust > 0 ? 'spend ' + C.gust + ' GUST' : 'bank GUST');
    const join = counters.length > 1
      ? counters.slice(0, -1).join(', ') + ', or ' + counters[counters.length - 1]
      : counters[0];
    if (threat.intent.t === 'attack' || threat.intent.t === 'multi') {
      const per = threat.intent.v + (threat.str || 0) + (threat.charged ? 8 : 0);
      const hits = threat.intent.t === 'multi' ? threat.intent.hits : 1;
      counterText = esc(threat.name) + ' attacks for ' + (hits > 1 ? per + ' x ' + hits : per)
        + ' \u2014 ' + join + '!';
    } else {
      counterText = esc(threat.name) + ': ' + BB.intentText(threat.intent, threat).label
        + ' \u2014 ' + join + '!';
    }
  }
  const foes = C.foes.map(foe => {
    const intent = BB.intentText(foe.intent, foe);
    const hpPct = Math.max(0, Math.round(100 * foe.hp / foe.maxhp));
    const targetable = G.selectedCard !== null && foe.hp > 0;
    return `<div class="foe ${foe.defId === 'stormking' ? 'boss' : ''} ${foe.hp <= 0 ? 'dead' : ''}
        ${targetable ? 'targetable' : ''} ${G.aimedFoe === foe.idx ? 'aimed' : ''}
        ${foe.idx === targetedIdx ? 'targeted' : ''} ${foe.flash ? 'hitflash' : ''}"
        data-action="foe" data-arg="${foe.idx}">
      ${foe.idx === targetedIdx ? '<div class="targettag">&#9673; TARGET</div>' : ''}
      <div class="intent ${intent.cls}"><span class="ic">${BB.intentIcon(foe.intent)}</span>${intent.label}</div>
      ${BB.foeSVG(foe.art)}
      ${floatersHTML(G, 'foe' + foe.idx)}
      ${chipsHTML([['block', foe.block, '&#128737; Block'], ['pop', foe.pop, '&#127880; POP'],
        ['vuln', foe.vuln, 'Vulnerable'], ['weak', foe.weak, 'Weak'], ['soak', foe.soak, 'Soak'],
        ['str', foe.str, 'Strength']])}
      <div class="nameplate"><div class="nm">${esc(foe.name)}</div>
        <div class="minihp"><i style="width:${hpPct}%"></i><span>${foe.hp} / ${foe.maxhp} HP</span></div></div>
    </div>`;
  }).join('');
  const orbs = [0, 1, 2].map(i => `<div class="orb ${i < C.energy ? '' : 'off'}"></div>`).join('');
  const hand = C.hand.map((inst, i) => BB.cardHTML(inst, {
    action: 'card', arg: i, key: i + 1,
    unplayable: BB.cardCost(inst) > C.energy, selected: G.selectedCard === i
  })).join('');
  const potions = G.potions.map((id, i) => {
    const p = BB.POTION_BY_ID[id];
    return `<div class="potion" data-action="potion" data-arg="${i}" title="${esc(p.name)}: ${esc(p.text)}">${BB.potionSVG(p.color)}</div>`;
  }).join('');
  return `
  <div id="scene" class="${G.shake ? 'shake' : ''}">
    <div class="hintbanner">${C.hint}</div>
    ${G.phaseBanner ? `<div class="phasebanner">${esc(G.phaseBanner)}</div>` : ''}
    <div id="hero">${BB.heroSVG()}${floatersHTML(G, 'hero')}${heroChips}
      <div class="nameplate"><div class="nm">Captain You</div>
      <div class="minihp"><i style="width:${Math.max(0, Math.round(100 * G.hp / G.maxhp))}%"></i>
      <span>${G.hp} / ${G.maxhp} HP</span></div></div>
    </div>
    <div id="foes">${foes}</div>
  </div>
  ${counterText ? `<div id="counterbanner">${counterText}</div>` : ''}
  <div id="guststrip">
    <div class="gustlabel">&#127788; GUST <b>${C.gust}/10</b></div>
    <div class="gusttrack"><div class="gustfill" style="width:${C.gust * 10}%"></div></div>
    <div class="gustnote">${C.gust > 0
      ? 'Gust Rider hits <b>' + (6 + C.gust) + '</b>! Skyward blocks <b>' + (6 + C.gust) + '</b>! Any Attack +<b>' + C.gust + '</b>.'
      : 'bank GUST: Gust Rider hits <b>6 + GUST</b>, Skyward blocks <b>6 + GUST</b>!'}</div>
  </div>
  <div id="bottom">
    <div class="sidepanel">
      <div class="turnlabel">Turn ${C.turn}</div>
      <div class="turnhint">click a card, then a target</div>
      <div class="energylabel">ENERGY</div>
      <div class="orbs">${orbs}</div>
      <div class="orbnum">${C.energy}<small>/${C.maxEnergy}</small></div>
      <div class="pile"><div class="pn">${C.drawPile.length}</div><div class="pl">DRAW PILE</div></div>
    </div>
    <div id="hand">${hand || '<div class="screensub">No cards in hand \u2014 end the turn!</div>'}</div>
    <div class="sidepanel">
      ${potions ? `<div class="potions">${potions}</div>` : ''}
      <button id="endturn" data-action="endturn">END TURN<small>PRESS E / SPACE</small></button>
      <div class="pilerow">
        <div class="pile discard"><div class="pn">${C.discard.length}</div><div class="pl">DISCARD</div></div>
        <div class="pile exhaust"><div class="pn">${C.exhaustPile.length}</div><div class="pl">EXHAUST</div></div>
      </div>
    </div>
  </div>`;
};
BB.mapHTML = function (G) {
  const map = G.map;
  const reachable = new Set(G.available);
  let lines = '';
  map.all.forEach(node => {
    node.next.forEach(nid => {
      const up = BB.nodeById(map, nid);
      const active = node.id === G.currentNode && reachable.has(nid);
      lines += `<path d="M ${node.x} ${node.y} Q ${(node.x + up.x) / 2} ${(node.y + up.y) / 2 - 18} ${up.x} ${up.y}"
        fill="none" stroke="${active ? '#d90452' : '#4a256e'}" stroke-width="${active ? 7 : 5.5}"
        stroke-dasharray="${active ? '0' : '2 10'}" stroke-linecap="round" opacity="${active ? 1 : 0.72}"/>`;
    });
  });
  const nodes = map.all.map(node => {
    const cls = ['mapnode', node.kind === 'boss' ? 'bossnode' : '',
      reachable.has(node.id) ? 'avail' : '', node.done ? 'done' : '',
      node.id === G.currentNode ? 'current' : ''].join(' ');
    return `<div class="${cls}" style="left:${node.x}px;top:${node.y}px"
      ${reachable.has(node.id) ? `data-action="node" data-arg="${node.id}"` : ''}
      title="Floor ${node.floor}: ${BB.NODE_LABEL[node.kind]}">
      ${BB.iconSVG(BB.NODE_ICON[node.kind])}<div class="nl">${BB.NODE_LABEL[node.kind]}</div></div>`;
  }).join('');
  const legend = ['battle', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']
    .map(k => `<span class="legendchip">${BB.NODE_LABEL[k]}</span>`).join('');
  return `<div class="screen">
    <div class="screentitle" style="font-size:36px;margin-top:8px">Chart Your Course, Captain!</div>
    <div class="screensub">Floor ${Math.min(G.floor, 12)} of 12 \u00B7 pick a glowing island \u00B7 every path climbs to the Storm King</div>
    <div id="mapwrap">
      <svg id="mapsvg" viewBox="0 0 1180 580">${lines}</svg>
      <div class="bosslabel" style="left:${map.boss.x}px;top:${map.boss.y - 76}px">&#128081; THE STORM KING &#128081;</div>
      ${nodes}
      <div class="maplegend">${legend}</div>
    </div>
  </div>`;
};
BB.rewardHTML = function (G) {
  const cards = G.reward.cards.map((id, i) =>
    BB.cardHTML(BB.makeCard(id), { size: 'big', action: 'draft', arg: i, key: i + 1 })).join('');
  return `<div class="screen">
    <div class="screentitle">Victory! Choose a Card</div>
    <div class="screensub">${esc(G.reward.banner)} \u00B7 draft 1 of 3, or skip for +15 gold</div>
    <div class="draftrow">${cards}</div>
    <div style="margin-top:26px;display:flex;gap:16px">
      <button class="ghostbtn" data-action="skipdraft">Skip (+15 gold)</button>
    </div>
  </div>`;
};
BB.shopHTML = function (G) {
  const s = G.shop;
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="shopitem"><div class="panel" style="width:252px;height:372px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:24px;color:#8a5aa8">SOLD!</div></div>`
    : `<div class="shopitem">${BB.cardHTML(BB.makeCard(item.id), { size: 'big', action: 'buycard', arg: i })}
       <div class="price">${item.price} gold</div></div>`).join('');
  const relic = s.relic ? `<div class="shopitem"><div class="panel" style="width:220px;text-align:center">
      <div style="width:74px;height:74px;margin:0 auto">${BB.iconSVG(BB.RELIC_BY_ID[s.relic.id].icon)}</div>
      <div style="font-weight:900;font-size:21px;color:#5a2d82;margin-top:6px">${esc(BB.RELIC_BY_ID[s.relic.id].name)}</div>
      <div style="font-weight:700;color:#8a5aa8;margin-top:4px">${esc(BB.RELIC_BY_ID[s.relic.id].text)}</div>
      <button class="tbtn" style="margin-top:12px" data-action="buyrelic">Buy relic</button></div>
      <div class="price">${s.relic.price} gold</div></div>` : '';
  const potion = s.potion ? `<div class="shopitem"><div class="panel" style="width:200px;text-align:center">
      <div style="width:64px;height:64px;margin:0 auto">${BB.potionSVG(BB.POTION_BY_ID[s.potion.id].color)}</div>
      <div style="font-weight:900;font-size:19px;color:#5a2d82;margin-top:6px">${esc(BB.POTION_BY_ID[s.potion.id].name)}</div>
      <div style="font-weight:700;color:#8a5aa8;margin-top:4px">${esc(BB.POTION_BY_ID[s.potion.id].text)}</div>
      <button class="tbtn" style="margin-top:12px" data-action="buypotion">Buy potion</button></div>
      <div class="price">${s.potion.price} gold</div></div>` : '';
  return `<div class="screen">
    <div class="screentitle">The Floating Bazaar</div>
    <div class="screensub">You have ${G.gold} gold \u00B7 cards, a relic, a potion \u2014 and card removal for ${s.removalPrice} gold</div>
    <div class="shoprow">${cards}${relic}${potion}</div>
    <div style="margin-top:20px;display:flex;gap:16px">
      <button class="ghostbtn" data-action="removal">Remove a card (${s.removalPrice} gold)</button>
      <button class="bigbtn" data-action="leave">Sail On &#8594;</button>
    </div>
  </div>`;
};
BB.restHTML = function (G) {
  const heal = Math.round(G.maxhp * 0.3);
  return `<div class="screen">
    <div class="screentitle">A Quiet Island</div>
    <div class="screensub">Campfire crackling, kettle on. Choose one, Captain.</div>
    <div class="choicecol">
      <button class="choice" data-action="restheal">&#128293; Rest and mend<small>Heal ${heal} HP (30% of max). You are at ${G.hp}/${G.maxhp}.</small></button>
      <button class="choice" data-action="restupgrade">&#128296; Tinker at the workbench<small>Upgrade a card in your deck (+ version, stronger numbers).</small></button>
    </div>
    <div class="titlehero" style="left:auto;right:70px;bottom:6px;width:330px;height:354px">${BB.heroSVG()}</div>
  </div>`;
};
BB.eventHTML = function (G) {
  const ev = G.event;
  const choices = ev.choices.map((c, i) =>
    `<button class="choice" data-action="eventchoice" data-arg="${i}">${esc(c.label)}<small>${esc(c.detail)}</small></button>`).join('');
  return `<div class="screen">
    <div style="width:92px;height:92px;margin-top:22px">${BB.iconSVG(ev.icon === 'candy' ? 'heart' : ev.icon === 'whale' ? 'compass' : ev.icon)}</div>
    <div class="screentitle" style="margin-top:2px">${esc(ev.title)}</div>
    <div class="panel" style="max-width:760px;margin-top:14px;font-size:20px;font-weight:700;line-height:1.45;text-align:center;color:#4a3566">${esc(ev.story)}</div>
    <div class="choicecol">${choices}</div>
  </div>`;
};
BB.treasureHTML = function (G) {
  const t = G.treasure;
  const relic = t.relic ? BB.RELIC_BY_ID[t.relic] : null;
  return `<div class="screen">
    <div class="screentitle">Treasure Island!</div>
    <div class="screensub">A chest washed up on a cloud. It was not even locked.</div>
    <div class="panel" style="margin-top:30px;text-align:center;width:520px">
      <div style="width:120px;height:120px;margin:0 auto">${BB.iconSVG('treasure')}</div>
      <div style="font-size:26px;font-weight:900;color:#b35c00;margin-top:8px">+${t.gold} gold</div>
      ${relic ? `<div style="width:70px;height:70px;margin:14px auto 0">${BB.iconSVG(relic.icon)}</div>
        <div style="font-size:24px;font-weight:900;color:#5a2d82">${esc(relic.name)}</div>
        <div style="font-weight:700;color:#8a5aa8;font-size:17px">${esc(relic.text)}</div>` : ''}
      ${t.potion ? `<div style="font-size:19px;font-weight:900;color:#1c7ed6;margin-top:10px">+ ${esc(BB.POTION_BY_ID[t.potion].name)} potion</div>` : ''}
    </div>
    <button class="bigbtn" style="margin-top:28px" data-action="leave">Pocket It All &#8594;</button>
  </div>`;
};
BB.titleHTML = function (G) {
  return `<div class="screen">
    <div class="titlehero">${BB.heroSVG()}</div>
    <div style="margin-left:340px;margin-top:54px;display:flex;flex-direction:column;align-items:center">
      <div class="gametitle">BALLOON<br><span class="alt">BRIGADE</span></div>
      <div class="screensub" style="font-size:20px;margin-top:14px">A roguelike deckbuilder of the Sugar Sky</div>
      <div class="panel" style="margin-top:20px;max-width:620px;font-size:18px;font-weight:700;line-height:1.5;text-align:center;color:#4a3566">
        Climb <b>12 floors</b> of floating islands. Bank <b style="color:#b35c00">GUST</b> so your next Attack
        lands harder, stick <b style="color:#c22e5a">POP</b> balloons on foes and burst them,
        <b style="color:#1e9e4a">LIFT</b> to block-and-draw. Draft cards, grab relics,
        and pop <b>THE STORM KING</b> before he pops you.
      </div>
      <button class="bigbtn" style="margin-top:26px;font-size:30px;padding:18px 64px" data-action="start">&#127880; SET SAIL!</button>
      <div style="margin-top:16px;font-weight:800;color:#5a2d82;background:rgba(255,255,255,.85);border-radius:999px;padding:5px 20px">
        Seed ${G.seed} \u00B7 <span class="kbd">1-9</span> cards \u00B7 <span class="kbd">E</span> end turn \u00B7
        <span class="kbd">D</span> deck \u00B7 <span class="kbd">M</span> mute
      </div>
    </div>
  </div>`;
};
BB.endHTML = function (G) {
  const won = G.screen === 'victory';
  const s = G.stats;
  const mins = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  return `<div class="screen">
    <div class="screentitle" style="font-size:64px;margin-top:44px">${won ? '&#128081; THE SKY IS YOURS!' : '&#127880; BALLOON DOWN\u2026'}</div>
    <div class="screensub" style="font-size:20px">${won
      ? 'The Storm King popped like a party favour. The Sugar Sky celebrates its Captain!'
      : 'You drift down through the clouds on floor ' + G.floor + '. The brigade will patch you up.'}</div>
    <div class="statgrid">
      <div class="statbox"><div class="sv">${Math.min(G.floor, 12)}/12</div><div class="sl">FLOOR REACHED</div></div>
      <div class="statbox"><div class="sv">${s.kills}</div><div class="sl">FOES POPPED</div></div>
      <div class="statbox"><div class="sv">${s.damage}</div><div class="sl">DAMAGE DEALT</div></div>
      <div class="statbox"><div class="sv">${G.deck.length}</div><div class="sl">CARDS IN DECK</div></div>
      <div class="statbox"><div class="sv">${G.relics.length}</div><div class="sl">RELICS</div></div>
      <div class="statbox"><div class="sv">${G.gold}</div><div class="sl">GOLD LEFT</div></div>
      <div class="statbox"><div class="sv">${s.cardsPlayed}</div><div class="sl">CARDS PLAYED</div></div>
      <div class="statbox"><div class="sv">${mins}m</div><div class="sl">RUN TIME \u00B7 SEED ${G.seed}</div></div>
    </div>
    <button class="bigbtn" style="margin-top:34px;font-size:28px" data-action="newrun">&#127880; NEW RUN</button>
  </div>`;
};
BB.deckOverlayHTML = function (G) {
  const sorted = G.deck.slice().sort((a, b) => BB.cardName(a).localeCompare(BB.cardName(b)));
  const cards = sorted.map(inst => BB.cardHTML(inst, {
    size: 'mini',
    action: G.pickMode ? 'pickcard' : null,
    arg: G.deck.indexOf(inst)
  })).join('');
  const title = G.pickMode === 'upgrade' ? 'Choose a Card to Upgrade'
    : G.pickMode === 'remove' ? 'Choose a Card to Remove' : 'Your Deck (' + G.deck.length + ' cards)';
  return `<div class="overlay">
    <div class="screentitle">${title}</div>
    <div class="deckgrid" style="width:1180px">${cards}</div>
    <button class="bigbtn" data-action="closedeck">Close (Esc)</button>
  </div>`;
};
