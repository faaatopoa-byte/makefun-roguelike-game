// Mouse + keyboard actions. Cards that need a target arm on first click
// (enemy rings appear) and fire on the enemy click; everything else plays
// immediately. Keys 1-5 mirror card clicks.
import { cardStats } from './cards.js';
import {
  startRun, enterNode, playCard, endTurn, usePotion, chooseReward, buyShopItem,
  chooseEvent, restHeal, claimTreasure, leaveToMap, removeDeckCard, restUpgrade,
  aliveEnemies,
} from './run.js';
import { sfx, audioState } from './audio.js';

export function cardNeedsTarget(run, handIdx) {
  const c = run.combat;
  if (!c || !c.hand[handIdx]) return false;
  const s = cardStats(c.hand[handIdx]);
  const targeted = (s.dmg || s.poison || s.vuln || s.weak) && !s.aoe;
  return Boolean(targeted && aliveEnemies(run).length > 1);
}
export function clickCard(run, handIdx) {
  if (run.screen !== 'combat') return;
  if (cardNeedsTarget(run, handIdx) && run.selected !== handIdx) {
    run.selected = handIdx;
    run.message = '';
    sfx.click();
    return;
  }
  if (playCard(run, handIdx)) sfx.hit();
}
export function handleAction(run, hit, restart) {
  if (!hit) return;
  const { action, data } = hit;
  switch (action) {
    case 'start': startRun(run); sfx.click(); break;
    case 'restart': restart(); break;
    case 'node': if (enterNode(run, data)) sfx.draw(); break;
    case 'card': clickCard(run, data); break;
    case 'enemy':
      if (run.selected >= 0) { if (playCard(run, run.selected, data)) sfx.hit(); }
      break;
    case 'endturn': if (endTurn(run)) sfx.block(); break;
    case 'potion': if (usePotion(run, data)) sfx.coin(); break;
    case 'reward': if (chooseReward(run, data)) sfx.coin(); break;
    case 'shop': if (buyShopItem(run, data)) sfx.coin(); break;
    case 'event': if (chooseEvent(run, data)) sfx.click(); break;
    case 'restheal': restHeal(run); sfx.win(); break;
    case 'restupgrade': run.restMode = 'upgrade'; run.deckOpen = true; break;
    case 'treasure': if (claimTreasure(run)) sfx.coin(); break;
    case 'leave': leaveToMap(run); break;
    case 'deck': run.deckOpen = true; break;
    case 'closedeck':
      run.deckOpen = false;
      if (run.restMode === 'upgrade') run.restMode = 'menu';
      if (run.pendingRemove) { run.pendingRemove = false; run.message = ''; }
      break;
    case 'deckcard':
      if (run.pendingRemove) removeDeckCard(run, data);
      else if (run.restMode === 'upgrade') { if (restUpgrade(run, data)) sfx.win(); }
      break;
    case 'mute': audioState.muted = !audioState.muted; break;
  }
}
export function handleKey(run, key, restart) {
  if (key >= '1' && key <= '5') clickCard(run, Number(key) - 1);
  else if (key === ' ' || key === 'e' || key === 'E') { if (endTurn(run)) sfx.block(); }
  else if (key === 'm' || key === 'M') audioState.muted = !audioState.muted;
  else if (key === 'r' || key === 'R') restart();
  else if (key === 'Escape') { run.selected = -1; run.deckOpen = false; if (run.restMode === 'upgrade') run.restMode = 'menu'; }
  else if ((key === 'Enter') && run.screen === 'title') startRun(run);
}
