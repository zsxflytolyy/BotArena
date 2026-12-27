'use strict';
const DuelLog=(()=>{
  const engine=typeof module==='undefined'?Duel:require('./duel.js');
  const limit=256*1024;
  const own=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  function fail(field,why){throw Error(field+': '+why)}
  function fields(obj,keys,where){
    if(!obj||typeof obj!=='object'||Array.isArray(obj))fail(where,'expected an object');
    for(const k of keys)if(!own(obj,k))fail(where+'.'+k,'missing field');
    if(Object.keys(obj).length!==keys.length)fail(where,'unexpected field');
  }
  function list(obj,n,where){
    if(!Array.isArray(obj)||obj.length!==n)fail(where,'expected '+n+' entries');
  }
  function integer(n,lo,hi,field){
    if(!Number.isInteger(n)||n<lo||n>hi)fail(field,'expected an integer from '+lo+' to '+hi);
  }
  // Traverse the bounded reference structure, never recursively follow unknown input.
  function match(input,known,where){
    if(Array.isArray(known)){
      list(input,known.length,where);
      known.forEach((v,i)=>match(input[i],v,where+'['+i+']'));
    }else if(known!==null&&typeof known==='object'){
      fields(input,Object.keys(known),where);
      for(const k of Object.keys(known))match(input[k],known[k],where+'.'+k);
    }else if(input!==known)fail(where,'does not match the recomputed duel');
  }
  function exportJSON(log){return JSON.stringify({format:'botarena/1',duel:log},null,2)}
  function importJSON(text){
    if(typeof text!=='string'||!text.trim())fail('JSON','paste or open a duel log');
    if(text.length>limit||new TextEncoder().encode(text).length>limit)fail('JSON','file exceeds 256 KiB');
    let envelope;
    try{envelope=JSON.parse(text)}
    catch(error){
      const at=error.message.match(/position (\d+)/);
      fail('JSON','invalid or incomplete input'+(at?' at character '+at[1]:''));
    }
    fields(envelope,['format','duel'],'log');
    if(envelope.format!=='botarena/1')fail('format','unsupported log version');
    const data=envelope.duel;
    const keys=['seed','strategies','versions','frames','hash'];
    if(data&&own(data,'settings'))keys.push('settings');
    fields(data,keys,'duel');
    integer(data.seed,0,4294967295,'seed');
    list(data.strategies,2,'strategies');list(data.versions,2,'versions');
    list(data.frames,60,'frames');
    const tuned=data.strategies.includes('Custom');
    if(tuned)list(data.settings,2,'settings');
    else if(own(data,'settings'))fail('settings','unexpected preset parameters');
    const specs=data.strategies.map((name,i)=>{
      const key='settings['+i+']';
      let spec=engine.bots.findIndex(bot=>bot.name===name);
      if(name==='Custom'){
        const entry=data.settings[i];
        fields(entry,['pressure','reserve'],key);
        integer(entry.pressure,0,100,key+'.pressure');
        if(entry.pressure%5)fail(key+'.pressure','expected steps of 5');
        integer(entry.reserve,0,12,key+'.reserve');
        spec=engine.custom(entry.pressure,entry.reserve);
      }else{
        if(spec<0)fail('strategies['+i+']','unknown bot');
        if(tuned&&data.settings[i]!==null)fail(key,'expected null');
      }
      if(data.versions[i]!==engine.strategy(spec).version)fail('versions['+i+']','unsupported strategy version');
      return spec;
    });
    const fresh=engine.simulate(data.seed,...specs);
    fresh.frames.forEach((f,i)=>match(data.frames[i],f,'Frame '+(i+1)));
    if(typeof data.hash!=='string'||!/^[0-9A-F]{8}$/.test(data.hash)||data.hash!==fresh.hash)
      fail('hash','expected the recomputed 8-character log ID');
    return {match:fresh,specs};
  }
  return {exportJSON,importJSON,limit};
})();
if(typeof module!=='undefined')module.exports=DuelLog;
