'use strict';
// A bot sees only its own inventory and the public order.
const Duel = (() => {
  const bots = [
    {name:'Kestrel', style:'Early volume', version:1, bid:({size, ceiling, left}) =>
      3 * size + Math.max(1, Math.round((ceiling - 3 * size) * (left > 10 ? .32 : .74)))},
    {name:'Atlas', style:'Margin first', version:1, bid:({size, ceiling, left}) =>
      Math.max(3 * size + 1, ceiling - Math.ceil((ceiling - 3 * size) * (left > 14 ? .45 : .26)))},
    {name:'Pace', style:'Budget by order', version:2, bid:({size, ceiling, left, order}) =>
      3*size + Math.max(1, Math.round((ceiling-3*size)*(left*30 >= 24*(31-order) ? .46 : .8)))},
    {name:'Draw', style:'Seeded spread', version:2, bid:({size, ceiling, roll}) =>
      3*size + Math.max(1, Math.round((ceiling-3*size)*(.25+.62*roll)))}
  ];

  function orders(seed) {
    let state = seed >>> 0;
    function sample(span) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return Math.floor(state / 4294967296 * span);
    }
    return Array.from({length:30}, () => ({size:1 + sample(5), ceiling:8 + sample(21)}));
  }

  function settle(order, seats, inventory, offers) {
    const cost = order.size * 3;
    const reasons = offers.map((price, bot) => {
      if (inventory[bot] < order.size) return 'No capacity';
      if (order.ceiling <= cost) return 'No margin';
      if (price == null) return 'Passed';
      if (!Number.isInteger(price)) return 'Not an integer';
      if (price <= cost) return 'Below margin';
      if (price > order.ceiling) return 'Over ceiling';
      return 'Valid';
    });
    const eligible = seats.filter(bot => reasons[bot] === 'Valid');
    const winner = eligible.sort((a,b) => offers[a] - offers[b])[0] ?? -1;
    const tied = eligible.length === 2 && offers[0] === offers[1];
    const earned = winner < 0 ? 0 : offers[winner] - cost;
    const cause = order.ceiling <= cost ? 'Ceiling does not exceed cost'
      : winner < 0 ? 'Neither bot has a valid bid'
      : tied ? 'Equal bids · seat 1 takes priority'
      : eligible.length === 1 ? 'Only valid bid' : 'Lowest valid bid';
    return {cost, reasons, winner, tied, earned, cause};
  }

  function quote(cost, ceiling, pressure) {
    if (ceiling <= cost) return null;
    return cost + Math.max(1,Math.floor(((ceiling-cost)*(100-pressure)+50)/100));
  }
  function custom(pressure,reserve) {
    if(!Number.isInteger(pressure)||pressure<0||pressure>100||pressure%5||
       !Number.isInteger(reserve)||reserve<0||reserve>12)throw RangeError('Invalid custom settings');
    return Object.freeze({pressure,reserve});
  }
  function customBid({size,ceiling,left,order},settings){
    if(left<size||ceiling<=3*size)return null;
    if(order<=20 && left-size<settings.reserve)return null;
    return quote(3*size,ceiling,settings.pressure);
  }
  function strategy(spec){
    if(Number.isInteger(spec)&&bots[spec])return bots[spec];
    if(!spec||typeof spec!=='object')throw RangeError('Unknown strategy');
    const settings=custom(spec.pressure,spec.reserve);
    return {name:'Custom',version:1,settings,bid:state=>customBid(state,settings)};
  }
  function simulate(seed,a=0,b=1) {
    if (!Number.isInteger(seed) || seed<0 || seed>4294967295) throw RangeError('Invalid seed');
    const team=[a,b].map(strategy);
    const schedule = orders(seed);
    const points = [0,0];
    const frames = [];
    for (const seats of [[0,1],[1,0]]) {
      const inventory = [24,24];
      let rng=seed^0x73d21;
      schedule.forEach((order, index) => {
        rng=(Math.imul(1664525,rng)+1013904223)>>>0;
        const offers = team.map((bot,i) => {
          if (inventory[i] < order.size || order.ceiling <= 3 * order.size) return null;
          return bot.bid(Object.freeze({...order,left:inventory[i],order:index+1,roll:rng/4294967296}));
        });
        const result = settle(order,seats,inventory,offers);
        team.forEach((bot,i)=>{
          if(bot.settings&&result.reasons[i]==='Passed')result.reasons[i]='Reserved';
        });
        const before = inventory.slice();
        if (result.winner >= 0) {
          inventory[result.winner] -= order.size;
          points[result.winner] += result.earned;
        }
        frames.push({...order,...result,order:index+1,seats,offers,before,
          remaining:inventory.slice(),scores:points.slice()});
      });
    }
    const log = {seed,strategies:team.map(b=>b.name),versions:team.map(b=>b.version),frames};
    if(team.some(b=>b.settings))log.settings=team.map(b=>b.settings??null);
    let value = 2166136261;
    for (const ch of JSON.stringify(log)) {
      value = Math.imul(value ^ ch.charCodeAt(0), 16777619);
    }
    return {...log,hash:(value>>>0).toString(16).padStart(8,'0').toUpperCase()};
  }
  function turningPoint(frames) {
    const sign=({scores:[x,y]})=>Math.sign(x-y);
    const result=sign(frames.at(-1));
    let i=frames.length-1;
    while(i>0 && sign(frames[i-1])===result) i--;
    if(!result && i===0)return {index:null,label:'Level throughout'};
    return {index:i,label:result?'Lasting lead':'Last equalizer'};
  }
  function describe(frame,side,bot) {
    const {size,ceiling,cost,offers,order,before}=frame;
    const left=before[side], bid=offers[side];
    if(left<size)return left+' left · needs '+size;
    if(ceiling<=cost)return 'No margin · cap ≤ cost';
    if(typeof bot==='object'){
      if(bid===null)return 'Keep '+bot.reserve+' until #21';
      if(ceiling-cost===1)return 'Only one valid price';
      return 'Pressure '+bot.pressure+' · '+cost+' + '+(bid-cost);
    }
    if(bid===null)return 'Declined order';
    const mood=bot===0?(left>10?'Early volume':'Protect stock'):
      bot===1?(left>14?'Margin first':'Hold margin'):
      bot===2?(left*30>=24*(31-order)?'On pace':'Conserve units'):'Seeded spread';
    return mood+' · '+cost+' + '+(bid-cost);
  }
  return {simulate,settle,bots,quote,turningPoint,describe,custom,customBid,strategy};
})();
if (typeof module !== 'undefined') module.exports = Duel;
