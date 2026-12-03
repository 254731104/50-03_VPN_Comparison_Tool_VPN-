/* VPN Toolkit shared runtime: theme, shared nav, brand tokens, icons, sharing. */
(function () {
  'use strict';
  var KEY = 'vpntoolkit-theme';

  function readTheme() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function systemDark() { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; }
  function applyTheme(dark) {
    document.documentElement.classList.toggle('dark', !!dark);
    document.body.classList.toggle('dark', !!dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    document.querySelectorAll('[id*="dark" i], [id*="theme" i], #darkBtn, #darkModeToggle').forEach(function (b) {
      if (!b || b.dataset.themeBound) return;
      b.dataset.themeBound = '1';
      b.innerHTML = dark ? '\u2600\uFE0F' : '\uD83C\uDF19';
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  var stored = readTheme();
  applyTheme(stored ? stored === 'dark' : systemDark());
  window.toggleDark = function () {
    var dark = !document.documentElement.classList.contains('dark');
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (e) {}
    applyTheme(dark);
  };
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[id*="dark" i], [id*="theme" i]');
    if (t && !t.dataset.themeClick) { t.dataset.themeClick = '1'; ev.preventDefault(); window.toggleDark(); }
  });
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!readTheme()) applyTheme(e.matches);
    });
  }

  var style = document.createElement('style');
  style.textContent = ':root{--qp-brand:#4A90D9}' +
    '.text-indigo-600,.text-indigo-400,.text-brand-600,.text-brand-400,.text-violet-600,' +
    '.text-purple-600,.text-emerald-600{color:#4A90D9!important}' +
    '.bg-indigo-600,.bg-brand-600,.bg-violet-600,.bg-purple-600,.bg-emerald-600{background-color:#4A90D9!important}' +
    '.bg-brand-50,.bg-indigo-50{background-color:#eaf3fb!important}' +
    '.hero-grad{background:linear-gradient(135deg,#4A90D9 0%,#2f6fb0 100%)!important}' +
    'html,body{max-width:100%;overflow-x:hidden}.grid>*,.flex>*{min-width:0}' +
    'input,select,textarea,img{max-width:100%}' +
    'a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid #4A90D9;outline-offset:2px}';
  document.head.appendChild(style);

  function initIcons() {
    if (window.lucide && window.lucide.createIcons) { try { window.lucide.createIcons(); } catch (e) {} }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initIcons);
  else initIcons();

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }
  window.qpCopy = copyText;

  function initShare() {
    var blocks = Array.prototype.slice.call(document.querySelectorAll('#share-block'));
    blocks.slice(1).forEach(function (b) { b.style.display = 'none'; });
    blocks.forEach(function (block) {
      var u = encodeURIComponent(location.href), t = encodeURIComponent(document.title);
      var tw = block.querySelector('#sb-tw'), fb = block.querySelector('#sb-fb'),
          dc = block.querySelector('#sb-dc'), cp = block.querySelector('#sb-cp');
      if (tw) tw.href = 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t;
      if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + u;
      if (dc) dc.href = 'https://discord.com/channels/@me?text=' + t + '%20' + u;
      if (cp && !cp.dataset.bound) {
        cp.dataset.bound = '1';
        cp.addEventListener('click', function () {
          copyText(location.href).then(function () {
            var old = cp.textContent; cp.textContent = 'Copied!';
            setTimeout(function () { cp.textContent = old; }, 1600);
          });
        });
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initShare);
  else initShare();
})();
