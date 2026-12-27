'use strict';
const League=(()=>{
  const engine=typeof module!=='undefined'?require('./duel.js'):Duel;
  const schedule=Array.from({length:20},(_,i)=>10000+i);
  function standings(seeds=schedule){
    const rows=engine.bots.map(({name},id)=>({id,name,w:0,d:0,l:0,total:0,pts:0}));
    const pairs=[],games=[];
    for(let a=0;a<rows.length;a++)for(let b=a+1;b<rows.length;b++){
      const pair={a,b,w:0,d:0,l:0};
      for(const seed of seeds){
        const log=engine.simulate(seed,a,b);
        const [x,y]=log.frames[59].scores;
        const left=x===y?'d':x>y?'w':'l';
        const right=x===y?'d':x<y?'w':'l';
        rows[a][left]++;rows[b][right]++;pair[left]++;
        rows[a].total+=x;rows[b].total+=y;
        games.push({a,b,seed,x,y,hash:log.hash});
      }
      pairs.push(pair);
    }
    for(const row of rows){
      row.pts=3*row.w+row.d;
      row.played=row.w+row.l+row.d;
      row.average=row.total/row.played;
      row.rate=(row.w+.5*row.d)/row.played;
    }
    rows.sort((a,b)=>b.pts-a.pts||b.total-a.total||a.id-b.id);
    return {rows,pairs,games};
  }
  return {standings,schedule};
})();
if(typeof module!=='undefined')module.exports=League;
