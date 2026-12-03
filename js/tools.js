/* VPN Toolkit interactions: comparison, value calculator, country finder, local leak checks. */
(function () {
  'use strict';
  var D = window.VPN_DATA;
  if (!D) return;

  function money(n) { return '$' + Number(n).toFixed(2); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function val(sel, fallback) {
    var n = document.querySelector(sel);
    return n ? n.value : fallback;
  }
  function checked(sel) {
    var n = document.querySelector(sel);
    return !!(n && n.checked);
  }
  function download(name, rows, headers) {
    var lines = [headers.join(',')].concat(rows.map(function (r) {
      return r.map(function (v) {
        var s = String(v);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(',');
    }));
    var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function bindCsv(selector, getter) {
    var btn = document.querySelector(selector);
    if (!btn || btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', function () { getter(); });
  }

  function initCompare() {
    var wrap = document.querySelector('[data-compare]');
    if (!wrap) return;
    var body = wrap.querySelector('[data-compare-body]');
    var count = wrap.querySelector('[data-count]');
    function render() {
      var f = {
        budget: val('[data-budget]', ''), devices: val('[data-devices]', ''),
        payment: val('[data-payment]', ''), use: val('[data-use]', 'budget'),
        p2p: checked('[data-p2p]'), kill: checked('[data-kill]'), nologs: checked('[data-nologs]'),
        sort: val('[data-sort]', 'score')
      };
      var rows = D.rank(f);
      body.innerHTML = '';
      rows.forEach(function (r) {
        var p = r.provider;
        var tr = el('tr', 'border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800');
        tr.innerHTML = '<td class="py-3 px-2 font-semibold">' + p.name + '</td>' +
          '<td class="py-3 px-2 text-right">' + money(p.monthly) + '</td>' +
          '<td class="py-3 px-2 text-right">' + money(p.annual) + '</td>' +
          '<td class="py-3 px-2 text-right">' + p.servers.toLocaleString() + '</td>' +
          '<td class="py-3 px-2 text-right">' + p.countries + '</td>' +
          '<td class="py-3 px-2 text-right">' + (p.devices > 100 ? 'Unlimited' : p.devices) + '</td>' +
          '<td class="py-3 px-2 text-right">' + p.speed + '/10</td>' +
          '<td class="py-3 px-2 text-right">' + p.privacy + '/10</td>' +
          '<td class="py-3 px-2 text-right font-bold text-brand">' + r.score + '</td>' +
          '<td class="py-3 px-2 text-right"><a class="text-brand hover:underline" target="_blank" rel="noopener nofollow" href="' + p.url + '">Visit</a></td>';
        body.appendChild(tr);
      });
      if (count) count.textContent = rows.length + ' providers · reviewed 2026-01';
      bindCsv('[data-csv]', function () {
        download('vpn-comparison.csv', rows.map(function (r) {
          return [r.provider.name, r.provider.monthly, r.provider.annual, r.provider.servers,
            r.provider.countries, r.provider.devices, r.provider.speed, r.provider.privacy, r.score];
        }), ['Provider', 'Monthly', 'Annual monthly', 'Servers', 'Countries', 'Devices', 'Speed', 'Privacy', 'Score']);
      });
    }
    wrap.addEventListener('input', render);
    wrap.addEventListener('change', render);
    render();
  }

  function initValue() {
    var wrap = document.querySelector('[data-value-tool]');
    if (!wrap) return;
    var body = wrap.querySelector('[data-value-body]');
    function render() {
      var months = Math.max(1, Number(val('[data-months]', '12')) || 12);
      var devices = Math.max(1, Number(val('[data-value-devices]', '1')) || 1);
      var use = val('[data-value-use]', 'budget');
      var rows = D.bestValue({ months: months, devices: devices, use: use });
      body.innerHTML = '';
      rows.forEach(function (r, i) {
        var tr = el('tr', 'border-b border-slate-100 dark:border-slate-700');
        tr.innerHTML = '<td class="py-3 px-2">' + (i + 1) + '</td>' +
          '<td class="py-3 px-2 font-semibold">' + r.name + '</td>' +
          '<td class="py-3 px-2 text-right">' + money(r.monthly) + '</td>' +
          '<td class="py-3 px-2 text-right">' + money(r.total) + '</td>' +
          '<td class="py-3 px-2 text-right">' + money(r.perDevice) + '</td>' +
          '<td class="py-3 px-2 text-right font-bold text-brand">' + r.score + '</td>' +
          '<td class="py-3 px-2 text-right text-xs">' + (r.monthly <= 3 ? 'Lowest tier' : 'Standard') + '</td>' +
          '<td class="py-3 px-2 text-right"><a class="text-brand hover:underline" target="_blank" rel="noopener nofollow" href="' + r.url + '">Check deal</a></td>';
        body.appendChild(tr);
      });
      bindCsv('[data-value-csv]', function () {
        download('vpn-value-calculator.csv', rows.map(function (r) {
          return [r.name, r.monthly, r.total, r.perDevice, r.score];
        }), ['Provider', 'Monthly', 'Total', 'Per device', 'Score']);
      });
    }
    wrap.addEventListener('input', render);
    wrap.addEventListener('change', render);
    render();
  }

  function initCountry() {
    var wrap = document.querySelector('[data-country-tool]');
    if (!wrap) return;
    var body = wrap.querySelector('[data-country-body]');
    var sel = wrap.querySelector('[data-country]');
    D.COUNTRIES.forEach(function (c) {
      var o = document.createElement('option'); o.value = c.code; o.textContent = c.name; sel.appendChild(o);
    });
    function render() {
      var code = sel.value || 'US';
      var rows = D.PROVIDERS.filter(function (p) { return p.regions.indexOf(code) !== -1; });
      body.innerHTML = '';
      rows.forEach(function (p) {
        var tier = p.speed >= 9 ? 'High' : p.speed >= 8 ? 'Good' : 'Standard';
        var tr = el('tr', 'border-b border-slate-100 dark:border-slate-700');
        tr.innerHTML = '<td class="py-3 px-2 font-semibold">' + p.name + '</td>' +
          '<td class="py-3 px-2">Yes</td>' +
          '<td class="py-3 px-2 text-right">' + tier + ' (' + p.speed + '/10)</td>' +
          '<td class="py-3 px-2 text-right">' + p.countries + '</td>' +
          '<td class="py-3 px-2 text-right"><a class="text-brand hover:underline" target="_blank" rel="noopener nofollow" href="' + p.url + '">Visit</a></td>';
        body.appendChild(tr);
      });
    }
    sel.addEventListener('change', render);
    render();
  }

  function privateIp(ip) {
    if (!ip) return false;
    if (ip.indexOf('192.168.') === 0 || ip.indexOf('10.') === 0 || ip.indexOf('172.16.') === 0) return true;
    if (/^169\.254\./.test(ip)) return true;
    return false;
  }
  function webrtcCheck() {
    return new Promise(function (resolve) {
      if (!window.RTCPeerConnection) { resolve({ status: 'unsupported', candidates: [] }); return; }
      var found = [], done = false;
      var pc;
      try { pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }); }
      catch (e) { resolve({ status: 'unsupported', candidates: [] }); return; }
      pc.onicecandidate = function (e) {
        if (!e.candidate) {
          if (!done) { done = true; resolve({ status: 'ok', candidates: found }); }
          return;
        }
        var m = /(\d{1,3}(?:\.\d{1,3}){3})/.exec(e.candidate.candidate || '');
        if (m && found.indexOf(m[1]) === -1) found.push(m[1]);
      };
      pc.createDataChannel(' leak-check');
      pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).catch(function () {
        if (!done) { done = true; resolve({ status: 'error', candidates: found }); }
      });
      setTimeout(function () {
        if (!done) { done = true; try { pc.close(); } catch (e) {} resolve({ status: 'timeout', candidates: found }); }
      }, 6000);
    });
  }
  function initLeak() {
    var wrap = document.querySelector('[data-leak-tool]');
    if (!wrap) return;
    var out = wrap.querySelector('[data-leak-result]');
    var btn = wrap.querySelector('[data-leak-run]');
    if (!btn || btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', function () {
      out.textContent = 'Running local WebRTC check…';
      webrtcCheck().then(function (r) {
        out.innerHTML = '';
        var items = [];
        var localIps = r.candidates.filter(privateIp);
        items.push({
          label: 'WebRTC local IP exposure',
          ok: r.status === 'ok' && localIps.length === 0,
          text: r.status === 'ok' ? (localIps.length ? 'Local IP address visible: ' + localIps.join(', ') : 'No private IP candidate detected.') : 'WebRTC check inconclusive (' + r.status + ').'
        });
        items.push({
          label: 'Browser online state',
          ok: navigator.onLine,
          text: navigator.onLine ? 'Browser reports an active network connection.' : 'Browser is offline.'
        });
        items.push({
          label: 'IPv6 exposure',
          ok: false,
          text: 'A static page cannot verify your IPv6 route. Use an independent IPv6 test while the VPN is on.'
        });
        items.push({
          label: 'DNS leak',
          ok: false,
          text: 'DNS queries cannot be read by this page. Run an independent DNS leak test while the VPN is on.'
        });
        var score = 100;
        items.forEach(function (it) { if (!it.ok) score -= 20; });
        var head = el('div', 'text-2xl font-bold text-brand mb-3', score + '/100 · local checks only');
        out.appendChild(head);
        var ul = el('ul', 'space-y-2 text-sm');
        items.forEach(function (it) {
          var li = el('li', it.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300',
            (it.ok ? '✓ ' : '! ') + it.label + ' — ' + it.text);
          ul.appendChild(li);
        });
        out.appendChild(ul);
        var note = el('p', 'text-xs text-slate-500 mt-4',
          'WebRTC, DNS and IPv6 status are checked locally where possible. This is not a full leak audit; verify with independent services before relying on a VPN for privacy.');
        out.appendChild(note);
        var a = el('a', 'inline-block mt-3 text-sm text-brand hover:underline', 'Open an independent DNS leak test ↗');
        a.href = 'https://www.dnsleaktest.com/'; a.target = '_blank'; a.rel = 'noopener nofollow';
        out.appendChild(a);
      });
    });
  }

  function init() {
    initCompare(); initValue(); initCountry(); initLeak();
    document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
