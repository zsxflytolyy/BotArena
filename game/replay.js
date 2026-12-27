'use strict';
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
let log=Duel.simulate(417), index=-1, timer=null, rate=1;
let active=[0,1];
let replaying=false, turn=Duel.turningPoint(log.frames);
const marks=[];
for(const [i,bot] of Duel.bots.entries()){
  for(const field of ['a','b']) $(field).add(new Option(bot.name+' · '+bot.style,i));
}
function fitNames(){
  for(const field of ['a','b']) Duel.bots.forEach((bot,i)=>{
    $(field).options[i].text=bot.name+(innerWidth<850?'':' · '+bot.style);
  });
}
addEventListener('resize',fitNames);
fitNames();
$('b').value='1';
function card(f,i,ready){
  const id=active[i], name=log.strategies[i],won=f.winner===i;
  const remaining=ready?24:f.remaining[i];
  const kind=ready?'Sealed':won?'Won +'+f.earned:f.tied?'Lost tie':f.reasons[i]==='Valid'?'Outbid':f.reasons[i];
  const bars=Array.from({length:24},(_,j)=>'<i class="'+(j<remaining?'full':j<f.before[i]?'spent':'')+'"></i>').join('');
  return `<article class="bot c${i} ${!ready&&won?'winner':''}">
    <div class="row"><h2>${i?'▲':'◆'} ${name}</h2><small>SEAT ${1+f.seats.indexOf(i)}</small></div>
    <canvas width="720" height="300" aria-hidden="true"></canvas>
    <div class="row bids"><div><small>BID</small><strong>${ready?'··':f.offers[i]??'—'}</strong></div>
    <b class="status">${kind}</b><div><small>PROFIT</small><strong>${ready?0:f.scores[i]}</strong></div></div>
    ${replaying?'<div class="why">'+Duel.describe(f,i,id)+'</div>':''}
    <div class="row capacity"><small>CAPACITY</small><b>${remaining} / 24</b></div><div class="bars">${bars}</div>
  </article>`;
}
function display(){
  const ready=index<0, f=log.frames[Math.max(0,index)], end=index===59;
  const diff=f.scores[0]-f.scores[1];
  $('mode').textContent=ready?'FREIGHT EXCHANGE  /  READY':replaying?'REPLAY  /  LEG '+(index<30?'01':'02'):end?'FINAL SCORE':(timer?'LIVE':'PAUSED')+'  /  LEG '+(index<30?'01':'02');
  $('title').textContent=ready?'Sealed bids':end?(diff===0?'Draw':log.strategies[diff>0?0:1]+' wins'):'Order '+pad(f.order)+' / 30';
  $('key').textContent=log.seed;
  $('digest').textContent=log.hash;
  $('loaded').hidden=!log.settings;
  $('loaded').textContent=log.settings?'Playing · '+active.map(specLabel).join(' vs '):'';
  $('board').innerHTML=card(f,0,ready)+`<article class="cargo">
  <div class="row"><small>MANIFEST</small><small>№ ${pad(f.order)}</small></div>
  <canvas width="720" height="300" aria-hidden="true"></canvas>
  <div class="row units"><h2>${f.size} unit${f.size===1?'':'s'}</h2><i></i></div>
  <div class="row cost"><span>Cost · 3 × ${f.size}</span><b>${f.cost}</b></div>
  <div class="row cost"><span>Bid ceiling</span><b>${f.ceiling}</b></div></article>`+card(f,1,ready);
  document.querySelectorAll('#board canvas').forEach((el,i)=>yard(el,[0,2,1][i],f.size));
  $('award').textContent=ready?'Pick two bots':f.winner<0?'Unallocated':log.strategies[f.winner]+' wins order';
  $('reason').textContent=ready?'Reveal both bids together. Highest profit after two legs wins.':f.cause;
  $('profit').textContent=ready?'30 × 2 orders':f.winner<0?'No change':f.offers[f.winner]+' − '+f.cost+' = +'+f.earned;
  $('counter').textContent=pad(index+1)+' / 60';
  $('play').textContent=timer?'Pause':end?'Replay':'Play';
  $('prev').disabled=index<=0;
  $('next').disabled=end;
  $('end').textContent=end?'Rematch ↻':'Result →';
  $('keyOrder').textContent=turn.index===null?'Level throughout':'Key order'+(replaying?' · '+pad(turn.index+1):'');
  if(replaying){
    const k=turn.index, pivotal=log.frames[k??0];
    const before=k>0?log.frames[k-1].scores:[0,0];
    const winner=pivotal.winner;
    $('turnLabel').textContent=turn.label.toUpperCase()+(k===null?'':' · '+pad(k+1));
    $('swing').textContent=k===null?'Draw':before.join(':')+' → '+pivotal.scores.join(':');
    $('totals').textContent=log.frames[59].scores.join(' : ');
    $('explain').textContent=k===null?'Neither bot took the lead.':
      log.strategies[winner]+' earned '+pivotal.earned+' on leg '+(k<30?1:2)+', order '+pivotal.order+
      (pivotal.tied?' by seat priority.':pivotal.offers[1-winner]===null?' with the only bid.':' with the lower bid.')+
      (turn.label==='Lasting lead'?' The lead held.':' Scores stayed level.');
    if(winner>=0 && pivotal.before[1-winner]===0){
      const rival=log.strategies[1-winner];
      $('explain').textContent=rival+' had 0 capacity left. '+log.strategies[winner]+
        ' took the whole order for '+pivotal.offers[winner]+' − '+pivotal.cost+' cost = +'+pivotal.earned+
        ' profit. '+(turn.label==='Lasting lead'?'The lead held.':'Scores stayed level.');
    }
  }
  marks.forEach((mark,i)=>{
    mark.className=(i<=index?'c'+log.frames[i].winner:'')+(index===i?' current':'');
    mark.classList.toggle('pivot',replaying&&i===turn.index);
    mark.setAttribute('aria-current',String(i===index));
  });
}
function pause(){
  clearTimeout(timer);
  timer=null;
}
function seek(i){
  pause();
  index=Math.max(0,Math.min(59,i));
  display();
}
function advance(){
  index++;
  if(index>=59)return seek(59);
  timer=setTimeout(advance,delay());
  display();
}
function delay(){
  const direction=i=>Math.sign(log.frames[i].scores[0]-log.frames[i].scores[1]);
  const swing=index>0&&direction(index)!==direction(index-1);
  return (index===turn.index?2300:swing?1450:1100)/rate;
}
function toggle(){
  if(timer)return seek(index);
  if(index===59)index=-1;
  if(index===-1)return advance();
  timer=setTimeout(advance,delay());
  display();
}
function start(){
  if(!$('setup').reportValidity())return;
  const next=['a','b'].map(readSpec);
  log=Duel.simulate($('seed').valueAsNumber,...next);
  active=next;
  turn=Duel.turningPoint(log.frames);
  switchMode(false);
  $('pending').hidden=true;
  pause();index=-1;advance();
}
$('setup').onsubmit=e=>{e.preventDefault();start()};
$('setup').oninput=()=>syncDraft();
for(let i=0;i<60;i++){
  const mark=document.createElement('button');
  mark.title='Leg '+(i<30?1:2)+' · Order '+(i%30+1);
  mark.setAttribute('aria-label',mark.title);
  mark.onclick=()=>seek(i);
  marks.push(mark);$('track').append(mark);
}
$('prev').onclick=()=>seek(index-1);
$('next').onclick=()=>seek(index+1);
$('play').onclick=toggle;
$('end').onclick=()=>{
  if(index!==59)return seek(59);
  const choice=typeof active[0]==='object'?0:(active[0]+1)%Duel.bots.length;
  setSpec('a',choice===active[1]?(choice+1)%4:choice);
  setSpec('b',active[1]);$('seed').value=log.seed;
  start();
};
let leagueLog;
function showLeague(on){
  if(timer)seek(index);
  $('lab').hidden=true;$('compare').setAttribute('aria-pressed','false');
  $('replay').setAttribute('aria-pressed','false');
  $('desk').hidden=on;
  $('standings').hidden=!on;
  $('arena').setAttribute('aria-pressed',String(!on));
  $('league').setAttribute('aria-pressed',String(on));
  if(!on||leagueLog)return;
  leagueLog=League.standings();
  const names=Duel.bots.map(bot=>bot.name);
  $('ranking').innerHTML='<div class="rank headings"><span>Bot</span><span>W</span><span>D</span><span>L</span><span>Avg profit</span><span>Points</span></div>'+
    leagueLog.rows.map((row,i)=>`<div class="rank"><b><i>${i+1}</i> ${row.name}</b>
    <span>${row.w}</span><span>${row.d}</span><span>${row.l}</span>
    <span>${row.average.toFixed(1)}</span><strong>${row.pts}</strong></div>`).join('');
  const matrix=$('pairs');
  matrix.innerHTML='<thead><tr><th scope="col">Bot</th>'+names.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead>';
  const body=matrix.createTBody();
  names.forEach((name,i)=>{
    const tr=body.insertRow();
    tr.innerHTML='<th scope="row">'+name+'</th>';
    names.forEach((opponent,j)=>{
    const cell=tr.insertCell();
    if(i===j){cell.textContent='—';return}
    const pair=leagueLog.pairs.find(p=>p.a===Math.min(i,j)&&p.b===Math.max(i,j));
    const result=i<j?[pair.w,pair.d,pair.l]:[pair.l,pair.d,pair.w];
    const button=document.createElement('button');
    button.textContent=result.join('/');
    button.setAttribute('aria-label',name+' vs '+opponent+' · '+result.join(' / '));
    button.className=result[0]>result[2]?'ahead':'';
    button.onclick=()=>{
      matrix.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(button===el)));
      $('pairTitle').textContent=names[pair.a]+' vs '+names[pair.b]+' · Replay scores in original order';
      $('matches').replaceChildren();
      for(const game of leagueLog.games.filter(g=>g.a===pair.a&&g.b===pair.b)){
        const row=document.createElement('button');
        row.innerHTML=`<small>SEED ${game.seed}</small> <b>${game.x} – ${game.y} →</b>`;
        row.onclick=()=>{
          showLeague(false);
          $('a').value=String(game.a);$('b').value=String(game.b);$('seed').value=game.seed;
          start();seek(59);window.scrollTo(0,0);
        };
        $('matches').append(row);
      }
      $('matches').scrollIntoView({block:'nearest'});
    };
    cell.append(button);
    });
  });
}
$('speed').onclick=()=>{
  rate=rate===8?1:rate*2;
  $('speed').textContent=rate+'×';
  if(timer){pause();timer=setTimeout(advance,delay())}
};
function switchMode(on){
  replaying=on;
  $('desk').classList.toggle('replaying',on);
  $('insight').hidden=!on;
  $('setup').hidden=on;
  syncDraft();
  $('arena').setAttribute('aria-pressed',String(!on));
  $('replay').setAttribute('aria-pressed',String(on));
  $('league').setAttribute('aria-pressed','false');
}
function openReplay(){
  showLeague(false);
  switchMode(true);
  seek(turn.index??0);
  window.scrollTo(0,0);
}
$('keyOrder').onclick=openReplay;
$('replay').onclick=openReplay;
$('arena').onclick=()=>{showLeague(false);switchMode(false);display()};
$('league').onclick=()=>showLeague(true);
$('help').onclick=()=>{if(timer)seek(index);$('rules').showModal()};
$('close').onclick=()=>$('rules').close();
document.addEventListener('keydown',e=>{
  if($('rules').open||$('tools').open||$('desk').hidden||e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();seek(index+(e.key==='ArrowLeft'?-1:1));
  }else if(e.key===' '&&!e.target.matches('button')){
    e.preventDefault();toggle();
  }
});
