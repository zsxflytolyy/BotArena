'use strict';
const specLabel=spec=>typeof spec==='number'?Duel.bots[spec].name:'Custom '+spec.pressure+' / '+spec.reserve;
const signed=n=>n>0?'+'+n:String(n);
for(const field of ['a','b','x','y']){
  const dispatch=field==='a'||field==='b';
  if(dispatch)$(field).add(new Option('Custom · tune bids','4'));
  const holder=document.createElement('div');
  holder.id=field+'Tuning';
  holder.className='tuner';
  holder.innerHTML=`<b>${field.toUpperCase()} · Custom</b>
    <label>PRESSURE <output id="${field}P">25</output>
    <input type="range" min="0" max="100" step="5" value="25" id="${field}Pressure"></label>
    <label>RESERVE <output id="${field}R">4</output>
    <input type="range" min="0" max="12" step="1" value="4" id="${field}Reserve"></label>
    <span>Higher pressure lowers bids. Keep reserve through order 20. A one-point margin fixes the price.</span>`;
  $(dispatch?'tuning':'tuneLab').append(holder);
}
function readSpec(field){
  return $(field).value==='4'?Duel.custom(+$(field+'Pressure').value,+$(field+'Reserve').value):+$(field).value;
}
function setSpec(field,spec){
  $(field).value=typeof spec==='number'?String(spec):'4';
  if(typeof spec==='object'){
    $(field+'Pressure').value=spec.pressure;
    $(field+'Reserve').value=spec.reserve;
  }
}
function syncTuning(fields,host){
  for(const id of fields){
    $(id+'Tuning').hidden=$(id).value!=='4';
    $(id+'P').textContent=$(id+'Pressure').value;
    $(id+'R').textContent=$(id+'Reserve').value;
  }
  $(host).hidden=!fields.some(id=>$(id).value==='4');
}
function syncDraft(){
  syncTuning(['a','b'],'tuning');
  if(replaying)$('tuning').hidden=true;
  $('pending').hidden=replaying||(JSON.stringify(['a','b'].map(readSpec))===JSON.stringify(active)&&$('seed').valueAsNumber===log.seed);
}
$('tuning').oninput=syncDraft;
let report=null, pageIndex=0;
function dirtyLab(){
  syncTuning(['x','y'],'tuneLab');
  $('labStatus').textContent='Draft only · Run comparison to apply.'+(report?' Showing X '+specLabel(report.xSpec)+' vs Y '+specLabel(report.ySpec)+' · seeds '+report.seeds.join(', '):'');
}
$('experiment').oninput=dirtyLab;
$('tuneLab').oninput=dirtyLab;
$('compare').onclick=()=>{
  showLeague(false);
  $('desk').hidden=true;$('arena').setAttribute('aria-pressed','false');
  $('compare').setAttribute('aria-pressed','true');$('lab').hidden=false;
  window.scrollTo(0,0);
};
function loadDuel(match,specs,step,asReplay=true){
  pause();
  showLeague(false);
  log=match;active=specs;turn=Duel.turningPoint(log.frames);
  setSpec('a',specs[0]);setSpec('b',specs[1]);$('seed').value=match.seed;
  switchMode(asReplay);
  seek(step);window.scrollTo(0,0);
}
function renderChanges(){
  const category=$('filter').value;
  const rows=report.rows.filter(row=>category==='All changes'||row.kind===category);
  const start=pageIndex*8;
  const batch=rows.slice(start,start+8);
  $('changes').innerHTML='<div class="change labels"><span>Opponent · seed</span><span>Leg / order</span><span>Change</span><span>X → Y · bids A/B</span><span>Profit Δ A/B</span><span>Replay</span></div>';
  for(const row of batch){
    const {pair,i,seed,opponent,shift,kind}=row;
    const [x,y]=pair.map(log=>log.frames[i]);
    const bid=f=>f.offers.map(v=>v??'–').join('/');
    const winner=f=>f.winner<0?'None':(f.winner?'B':'A')+' +'+f.earned;
    const cell=document.createElement('div');
    cell.className='change';
    cell.innerHTML=`<b>${Duel.bots[opponent].name} · ${seed}</b><span>L${i<30?1:2} / #${pad(x.order)}</span>
      <span><b>${kind}</b><small>${winner(x)} → ${winner(y)}</small></span>
      <span>${bid(x)} → ${bid(y)}<small>Left ${x.remaining.join('/')} → ${y.remaining.join('/')}</small></span>
      <b>${shift.map(signed).join(' / ')}</b><span class="openPair"></span>`;
    for(let n=0;n<2;n++){
      const go=document.createElement('button');
      go.textContent=n?'Y':'X';
      go.title='Replay '+go.textContent+' · '+seed+' · frame '+(i+1);
      go.onclick=()=>loadDuel(pair[n],[n?report.ySpec:report.xSpec,opponent],i);
      cell.lastElementChild.append(go);
    }
    $('changes').append(cell);
  }
  if(!rows.length)$('changes').insertAdjacentHTML('beforeend','<p>No differences in this selection.</p>');
  $('pageNo').textContent=rows.length?(start+1)+'–'+(start+batch.length)+' of '+rows.length:'0 changes';
  $('earlier').disabled=!pageIndex;$('later').disabled=start+8>=rows.length;
}
$('filter').onchange=()=>{pageIndex=0;renderChanges()};
$('earlier').onclick=()=>{pageIndex--;renderChanges()};
$('later').onclick=()=>{pageIndex++;renderChanges()};
$('experiment').onsubmit=e=>{
  e.preventDefault();
  try{
    const raw=$('sample').value.split(',').map(s=>s.trim());
    if(raw.some(s=>!/^\d{1,10}$/.test(s)||Number(s)>4294967295))throw Error('Use unsigned 32-bit seeds separated by commas.');
    report=Comparison.run(readSpec('x'),readSpec('y'),raw.map(Number));
    const {counts,totals,other,seeds,xSpec,ySpec}=report;
    $('labStatus').textContent='Applied · X '+specLabel(xSpec)+' vs Y '+specLabel(ySpec)+' · '+seeds.length*3+' paired duels · '+seeds.length*180+' orders';
    $('metrics').innerHTML=`<div class="mainMetric"><small>PROFIT · Y − X</small><strong>${signed(totals[1]-totals[0])}</strong>
    <span>X ${totals[0]} → Y ${totals[1]} · Rivals ${signed(other[1]-other[0])}<br>Lead change ${signed(totals[1]-totals[0]-other[1]+other[0])}</span></div>`+
      Object.entries(counts).map(([k,v])=>`<div><small>${k.toUpperCase()}</small><strong>${v}</strong></div>`).join('');
    $('labResults').hidden=false;$('filter').selectedIndex=0;pageIndex=0;renderChanges();
  }catch(err){$('labStatus').textContent=err.message+' Previous results unchanged.'}
};
syncTuning(['x','y'],'tuneLab');
syncDraft();
display();
