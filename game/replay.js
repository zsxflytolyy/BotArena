'use strict';
const byId = id => document.getElementById(id);
let duel = Duel.simulate(417);
let index = 7;
let timer = null;
const pad = number => String(number).padStart(2,'0');

function ledger(frame, bot) {
  const won = frame.winner === bot;
  const left = frame.remaining[bot];
  const bars = Array.from({length:24}, (_,i) =>
    '<i class="' + (i < left ? 'full' : i < frame.before[bot] ? 'spent' : '') + '"></i>').join('');
  return `<article class="bot c${bot}">
    <div class="row"><span class="symbol">${bot ? '▲' : '◆'}</span><h2>${duel.strategies[bot]}</h2><small>SEAT ${frame.seats.indexOf(bot)+1}</small></div>
    <div class="row quote"><div><small>REVEALED BID</small><em>${frame.offers[bot] ?? '—'}</em></div>
    <b>${won ? 'WON +' + frame.earned : frame.tied ? 'Lost tie' :
      frame.reasons[bot] === 'Valid' ? 'Outbid' : frame.reasons[bot]}</b></div>
    <div class="row"><small>CAPACITY LEFT</small><b>${left} / 24</b></div>
    <div class="bars">${bars}</div>
    <div class="row total"><small>TOTAL SCORE</small><strong>${frame.scores[bot]}</strong></div>
  </article>`;
}

function freight(size) {
  const boxes = Array.from({length:size}, (_,i) =>
    `<g transform="translate(${(i-(size-1)/2)*30} 0)">
    <path fill="#ffb14a" d="M0 0l14 8v28L0 28z"/>
    <path fill="#d96427" d="M14 8l14-8v28l-14 8z"/>
    <path fill="#ffdb8e" d="M0 0l14-8 14 8-14 8z"/>
    <path d="M7 -4l14 8v12M4 17v7m4-5v7" fill="none" stroke="#693811" stroke-width="2"/>
    </g>`).join('');
  return `<svg viewBox="-80 -18 188 70" aria-label="${size} cargo units">
    <path d="M-76 43H101" stroke="#758893" stroke-dasharray="4 3"/>${boxes}</svg>`;
}

function display() {
  const f = duel.frames[index];
  const final = index === 59;
  const leg = index < 30 ? 1 : 2;
  byId('mode').textContent = final ? 'DUEL COMPLETE' : (timer ? 'PLAYING' : 'REPLAY') + '   /   LEG 0' + leg;
  byId('title').textContent = final ? (f.scores[0] === f.scores[1] ? 'Draw' :
    duel.strategies[Number(f.scores[1] > f.scores[0])] + ' wins') : 'Order ' + pad(f.order) + ' / 30';
  byId('key').textContent = duel.seed;
  byId('digest').textContent = duel.hash;
  byId('board').innerHTML = ledger(f,0) + `<article class="cargo">
    <small>DELIVERY ORDER &nbsp; / &nbsp; ${pad(f.order)}</small>
    ${freight(f.size)}<h2>${f.size} unit${f.size === 1 ? '' : 's'}</h2>
    <div class="row"><span>Cost · 3 per unit</span><b>${f.cost}</b></div>
    <div class="row"><span>Price ceiling</span><b>${f.ceiling}</b></div>
    </article>` + ledger(f,1);
  byId('award').textContent = f.winner < 0 ? 'Unallocated' : duel.strategies[f.winner] + ' wins order';
  byId('reason').textContent = f.cause;
  byId('profit').textContent = f.winner < 0 ? 'No change' :
    f.offers[f.winner] + ' − ' + f.cost + ' = +' + f.earned;
  byId('counter').textContent = pad(index+1) + ' / 60';
  byId('play').textContent = timer ? 'Pause' : final ? 'Replay' : 'Play';
  byId('prev').disabled = index === 0;
  byId('next').disabled = final;
  [...byId('track').children].forEach((mark,i) => {
    mark.className = (i <= index ? 'c' + duel.frames[i].winner : '') + (i === index ? ' current' : '');
    mark.setAttribute('aria-current',String(i === index));
  });
}
function seek(i) {
  clearInterval(timer);
  timer = null;
  index = Math.max(0,Math.min(59,i));
  display();
}
function toggle() {
  if (timer) return seek(index);
  if (index === 59) index = 0;
  timer = setInterval(() => {
    if (index >= 58) return seek(59);
    index++;
    display();
  },950);
  display();
}
for (let i=0; i<60; i++) {
  const mark = document.createElement('button');
  mark.title = 'Leg ' + (i<30 ? 1 : 2) + ' · Order ' + (i%30+1);
  mark.onclick = () => seek(i);
  byId('track').append(mark);
}
byId('prev').onclick = () => seek(index-1);
byId('next').onclick = () => seek(index+1);
byId('play').onclick = toggle;
byId('setup').onsubmit = event => {
  event.preventDefault();
  duel = Duel.simulate(byId('seed').valueAsNumber);
  seek(0);
};
document.addEventListener('keydown', event => {
  if (event.target.matches('input') || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === ' ' && event.target.matches('button:focus-visible') && !event.target.matches('#play')) {
    // Preserve native Space activation for keyboard navigation.
    if (event.target.matches(':focus') && event.target.dataset.keyboard === 'yes') return;
  }
  if (!['ArrowLeft','ArrowRight',' '].includes(event.key)) return;
  event.preventDefault();
  if (event.key === ' ') toggle();
  else seek(index + (event.key === 'ArrowLeft' ? -1 : 1));
});
document.addEventListener('keyup', event => {
  if (event.key === 'Tab' && event.target.matches('button')) event.target.dataset.keyboard = 'yes';
});
document.addEventListener('pointerdown', event => {
  if (event.target.matches('button')) delete event.target.dataset.keyboard;
});
display();
