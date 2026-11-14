(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Gắn module vào màn hình ---------- */
  var host = $('#view');
  var box = document.createElement('div');
  host.appendChild(box);
  if (window.Pinyin) window.Pinyin.mount(box);
  else box.innerHTML = '<div class="card empty">Không tải được mục pinyin.</div>';

  /* ---------- Cập nhật phiên bản app (service worker) ---------- */
  var swReg = null, updating = false;
  function showUpdateBar(worker) {
    if ($('#updateBar')) return;
    var bar = document.createElement('div');
    bar.id = 'updateBar';
    bar.setAttribute('role', 'alert');
    bar.innerHTML = '<span>Có phiên bản mới của app</span><button class="btn primary" type="button">Cập nhật</button>';
    bar.querySelector('button').addEventListener('click', function () {
      updating = true;
      worker.postMessage({ type: 'SKIP_WAITING' });
    });
    document.body.appendChild(bar);
  }
  function watchWorker(reg) {
    var w = reg.installing;
    if (!w) return;
    w.addEventListener('statechange', function () {
      if (w.state === 'installed' && navigator.serviceWorker.controller) showUpdateBar(w);
    });
  }
  function checkAppUpdate() { if (swReg) swReg.update().catch(function () {}); }
  function initServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      swReg = reg;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBar(reg.waiting);
      reg.addEventListener('updatefound', function () { watchWorker(reg); });
      setInterval(checkAppUpdate, 2 * 3600 * 1000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (updating) location.reload();
    });
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkAppUpdate(); });
  window.addEventListener('load', initServiceWorker);
})();
