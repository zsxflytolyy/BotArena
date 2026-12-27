'use strict';
const Comparison=(()=>{
  const engine=typeof module==='undefined'?Duel:require('./duel.js');
  const differs=(a,b)=>a[0]!==b[0]||a[1]!==b[1];
  const net=(frame,side)=>frame.winner===side?frame.earned:0;
  function changes(x,y){
    if(x.seed!==y.seed||x.strategies[1]!==y.strategies[1]||x.versions[1]!==y.versions[1]||
       x.frames.length!==60||y.frames.length!==60)throw Error('Missing frames or different fixtures');
    const rows=[],delta=[0,0];
    for(let i=0;i<60;i++){
      const a=x.frames[i],b=y.frames[i];
      if(!a||!b||a.order!==i%30+1||b.order!==a.order||a.size!==b.size||a.ceiling!==b.ceiling||
          differs(a.seats,b.seats)||differs(a.seats,i<30?[0,1]:[1,0]))throw Error('Unpaired order '+(i+1));
      const shift=delta.map((_,side)=>net(b,side)-net(a,side));
      shift.forEach((d,j)=>delta[j]+=d);
      const kind=a.winner!==b.winner||a.earned!==b.earned?'Result':
        differs(a.remaining,b.remaining)||differs(a.before,b.before)?'Capacity':
        differs(a.offers,b.offers)?'Bid only':null;
      if(kind)rows.push({i,kind,shift});
    }
    if(delta.some((v,j)=>v!==y.frames[59].scores[j]-x.frames[59].scores[j]))throw Error('Profit reconciliation failed');
    return {rows,delta};
  }
  function run(xSpec,ySpec,seeds){
    if(!Array.isArray(seeds)||!seeds.length||seeds.length>10||new Set(seeds).size!==seeds.length)
      throw Error('Enter 1–10 distinct seeds.');
    const rows=[],totals=[0,0],other=[0,0],counts={Result:0,Capacity:0,'Bid only':0};
    for(const opponent of [1,2,3])for(const seed of seeds){
      const pair=[xSpec,ySpec].map(spec=>engine.simulate(seed,spec,opponent));
      const diff=changes(...pair);
      pair.forEach((log,j)=>{totals[j]+=log.frames[59].scores[0];other[j]+=log.frames[59].scores[1]});
      for(const row of diff.rows){
        counts[row.kind]++;
        rows.push({...row,seed,opponent,pair});
      }
    }
    return {rows,totals,other,counts,seeds,xSpec,ySpec};
  }
  return {changes,run};
})();
if(typeof module!=='undefined')module.exports=Comparison;
