'use strict';
// A bot sees only its own inventory and the public order.
const Duel = (() => {
  const bots = [
    {name:'Kestrel', bid:({size, ceiling, left}) =>
      3 * size + Math.max(1, Math.round((ceiling - 3 * size) * (left > 10 ? .32 : .74)))},
    {name:'Atlas', bid:({size, ceiling, left}) =>
      Math.max(3 * size + 1, ceiling - Math.ceil((ceiling - 3 * size) * (left > 14 ? .45 : .26)))}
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

  function simulate(seed) {
    const schedule = orders(seed);
    const points = [0,0];
    const frames = [];
    for (const seats of [[0,1],[1,0]]) {
      const inventory = [24,24];
      schedule.forEach((order, index) => {
        const offers = bots.map((bot,i) => {
          if (inventory[i] < order.size || order.ceiling <= 3 * order.size) return null;
          return bot.bid({...order, left:inventory[i]});
        });
        const result = settle(order,seats,inventory,offers);
        const before = inventory.slice();
        if (result.winner >= 0) {
          inventory[result.winner] -= order.size;
          points[result.winner] += result.earned;
        }
        frames.push({...order,...result,order:index+1,seats,offers,before,
          remaining:inventory.slice(),scores:points.slice()});
      });
    }
    const log = {seed,strategies:bots.map(b=>b.name),frames};
    let value = 2166136261;
    for (const ch of JSON.stringify(log)) {
      value = Math.imul(value ^ ch.charCodeAt(0), 16777619);
    }
    return {...log,hash:(value>>>0).toString(16).padStart(8,'0').toUpperCase()};
  }
  return {simulate,settle};
})();
if (typeof module !== 'undefined') module.exports = Duel;
