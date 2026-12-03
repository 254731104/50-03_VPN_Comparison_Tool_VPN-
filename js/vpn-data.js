/* VPN Toolkit dataset — editorial estimates, reviewed 2026-01. Not live pricing. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VPN_DATA = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var PROVIDERS = [
    { code:'nordvpn', name:'NordVPN', monthly:12.99, annual:3.99, servers:6000, countries:60, devices:6, speed:9, privacy:9,
      streaming:['Netflix','Disney+','HBO'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','JP','CA','AU','FR','NL','BR'], url:'https://nordvpn.com/', deal:'Check official site for current promotion.' },
    { code:'expressvpn', name:'ExpressVPN', monthly:12.95, annual:6.67, servers:3000, countries:105, devices:5, speed:9, privacy:9,
      streaming:['Netflix','Disney+','HBO'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','JP','CA','AU','FR','NL','SG','IN'], url:'https://www.expressvpn.com/', deal:'Check official site for current promotion.' },
    { code:'surfshark', name:'Surfshark', monthly:15.95, annual:2.49, servers:3200, countries:100, devices:999, speed:8, privacy:8,
      streaming:['Netflix','Disney+','HBO'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','JP','CA','AU','FR','NL','BR','IN'], url:'https://surfshark.com/', deal:'Unlimited devices on standard plans.' },
    { code:'protonvpn', name:'Proton VPN', monthly:10.00, annual:4.99, servers:9000, countries:70, devices:10, speed:8, privacy:10,
      streaming:['Netflix','Disney+'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','JP','CA','FR','NL','CH'], url:'https://protonvpn.com/', deal:'Free tier available with limits.' },
    { code:'cyberghost', name:'CyberGhost', monthly:12.99, annual:2.19, servers:9000, countries:90, devices:7, speed:7, privacy:7,
      streaming:['Netflix','Disney+'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal'],
      regions:['US','UK','DE','JP','CA','AU','FR','RO'], url:'https://www.cyberghostvpn.com/', deal:'Long-term plan gives the lowest monthly rate.' },
    { code:'pia', name:'Private Internet Access', monthly:11.95, annual:2.19, servers:10000, countries:70, devices:10, speed:8, privacy:9,
      streaming:['Netflix','Disney+'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','JP','CA','AU','FR','NL'], url:'https://www.privateinternetaccess.com/', deal:'Check official site for current promotion.' },
    { code:'mullvad', name:'Mullvad', monthly:5.50, annual:5.50, servers:800, countries:40, devices:5, speed:8, privacy:10,
      streaming:['Netflix'], p2p:true, kill:true, noLogs:true, payments:['Card','Crypto'],
      regions:['US','UK','DE','JP','CA','FR','NL','SE'], url:'https://mullvad.net/', deal:'Flat monthly price; no long-term lock-in.' },
    { code:'windscribe', name:'Windscribe', monthly:9.00, annual:4.08, servers:700, countries:60, devices:10, speed:7, privacy:8,
      streaming:['Netflix','Disney+'], p2p:true, kill:true, noLogs:true, payments:['Card','PayPal','Crypto'],
      regions:['US','UK','DE','CA','FR','NL','CH'], url:'https://windscribe.com/', deal:'Free plan with monthly data cap.' }
  ];
  var COUNTRIES = [
    { code:'US', name:'United States' }, { code:'UK', name:'United Kingdom' }, { code:'DE', name:'Germany' },
    { code:'JP', name:'Japan' }, { code:'CA', name:'Canada' }, { code:'AU', name:'Australia' },
    { code:'FR', name:'France' }, { code:'NL', name:'Netherlands' }, { code:'BR', name:'Brazil' },
    { code:'IN', name:'India' }, { code:'SG', name:'Singapore' }, { code:'CH', name:'Switzerland' },
    { code:'SE', name:'Sweden' }, { code:'RO', name:'Romania' }
  ];
  var USES = [
    { id:'streaming', label:'Streaming' }, { id:'privacy', label:'Privacy' },
    { id:'gaming', label:'Gaming' }, { id:'remote', label:'Remote work' }, { id:'budget', label:'Best value' }
  ];

  function score(p, use) {
    var base = (p.speed * 0.25 + p.privacy * 0.3 + Math.min(10, p.servers / 1000) * 0.15 + (p.noLogs ? 1 : 0) + (p.kill ? 1 : 0));
    if (use === 'streaming') base += p.streaming.length * 0.8;
    if (use === 'privacy') base += p.privacy * 0.7;
    if (use === 'gaming') base += p.speed * 0.7;
    if (use === 'remote') base += (p.kill ? 1 : 0) + p.speed * 0.3;
    if (use === 'budget') base += Math.max(0, 10 - p.annual) * 0.8;
    return Math.min(10, Math.round(base * 10) / 10);
  }
  function filter(f) {
    f = f || {};
    return PROVIDERS.filter(function (p) {
      if (f.budget && p.annual > Number(f.budget)) return false;
      if (f.devices && p.devices < Number(f.devices)) return false;
      if (f.payment && p.payments.indexOf(f.payment) === -1) return false;
      if (f.use === 'streaming' && !p.streaming.length) return false;
      if (f.use === 'privacy' && p.privacy < 8) return false;
      if (f.p2p && !p.p2p) return false;
      if (f.kill && !p.kill) return false;
      if (f.nologs && !p.noLogs) return false;
      if (f.country && p.regions.indexOf(f.country) === -1) return false;
      return true;
    });
  }
  function rank(f) {
    var use = (f && f.use) || 'budget';
    return filter(f).map(function (p) {
      return { provider: p, score: score(p, use), monthlyEquivalent: p.annual };
    }).sort(function (a, b) {
      if (f && f.sort === 'price') return a.monthlyEquivalent - b.monthlyEquivalent;
      if (f && f.sort === 'speed') return b.provider.speed - a.provider.speed;
      return b.score - a.score;
    });
  }
  function bestValue(opts) {
    var months = Math.max(1, Number(opts.months) || 12);
    var devices = Math.max(1, Number(opts.devices) || 1);
    var use = opts.use || 'budget';
    var rows = rank({ use: use, devices: devices });
    return rows.map(function (r) {
      var total = r.provider.annual * months;
      return {
        name: r.provider.name, code: r.provider.code, score: r.score,
        monthly: r.provider.annual, total: Math.round(total * 100) / 100,
        perDevice: Math.round(total / devices * 100) / 100, url: r.provider.url
      };
    });
  }
  return { PROVIDERS: PROVIDERS, COUNTRIES: COUNTRIES, USES: USES,
           score: score, filter: filter, rank: rank, bestValue: bestValue };
});
