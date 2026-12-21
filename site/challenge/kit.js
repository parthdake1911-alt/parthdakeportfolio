
(function () {
  var TICK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  var phs = Array.prototype.slice.call(document.querySelectorAll('.ph')), N = phs.length;
  var q = new URLSearchParams(location.search), k = Math.min(N, Math.max(1, +(q.get('s') || 1)));
  var $ = function (r, sel) { return Array.prototype.slice.call(r.querySelectorAll(sel)); };
  function fit() { document.body.style.setProperty('--s', (innerWidth / 390).toFixed(4)); }
  fit(); addEventListener('resize', fit);
  function hot(el, go) { el.classList.add('hot'); el.dataset.go = go; el.setAttribute('role', 'button'); el.tabIndex = 0; }
  function label(t) { return t.split(' · ')[0]; }
  phs.forEach(function (ph, i) {
    $(ph, '.wrap, .sheet, .bars, .chat, .otp, .card, .chips, .opts, .grid2, .map svg').forEach(function (box) {
      var n = 0; Array.prototype.forEach.call(box.children, function (c) { c.style.setProperty('--n', n++); });
    });
    $(ph, '.pin').forEach(function (p, j) { p.style.setProperty('--n', j); });
    var bk = ph.querySelector('.top .bk'); if (bk) { if (i > 0) hot(bk, 'prev'); else bk.style.visibility = 'hidden'; }
    var sc = ph.querySelector('.scrim'); if (sc && i > 0) sc.dataset.go = 'prev';
    var row = ph.querySelector('.sbtns') || ph.querySelector('.btns');
    var btn = row && Array.prototype.find.call(row.children, function (b) { return !b.classList.contains('dis'); });
    if (row) Array.prototype.forEach.call(row.children, function (b) {
      if (b === btn || b.classList.contains('dis')) return;
      var t = b.textContent.trim();
      if (/^start over/i.test(t)) hot(b, 'first');
      else if (/^(undo|not now|not tonight|no thanks|cancel|skip|back|decline|keep it|keep mine|keep trying|i’m not leaving|i’ll skip|leave the queue|wait|stay in)/i.test(t)) hot(b, i > 0 ? 'prev' : 'toast');
      else hot(b, 'toast');
    });
    if (btn && /^hold/i.test(btn.textContent.trim())) { hot(btn, 'hold'); btn.insertAdjacentHTML('afterbegin', '<s class="fill"></s>'); return; }
    if (btn) { hot(btn, 'next'); return; }
    if (row && row.children.length) { ph.dataset.locked = '1'; return; }   // disabled button: it unlocks after the user does the step
    var tgt = ph.querySelector('.wrap .li, .wrap .tile, .wrap .opt, .wrap .banner, .wrap .person, .wrap .st, .wrap .photo, .wrap .bub, .wrap .card:not(.field), .wrap > *:not(div[style]):not(.field)');
    hot(tgt || ph.querySelector('.wrap'), 'next');
  });
  function unlock(ph) {
    if (!ph.dataset.locked) return; delete ph.dataset.locked;
    var row = ph.querySelector('.sbtns') || ph.querySelector('.btns'), b = row.children[0];
    b.classList.remove('dis'); b.classList.add('acc', 'unl'); b.textContent = label(b.textContent); hot(b, 'next');
    $(ph, '.otp span').forEach(function (d) { if (!d.textContent.trim()) d.textContent = '•'; d.classList.remove('on'); });
  }
  var cur = null;
  function play() { document.body.classList.remove('play'); void document.body.offsetWidth; document.body.classList.add('play'); }
  function show(n, dir) {
    if (n < 1) n = 1; if (n > N) { n = 1; dir = 'back'; }
    var ph = phs[n - 1]; if (cur === ph && !dir) return play();
    if (cur) cur.classList.remove('show', 'fwd', 'back');
    ph.classList.add('show'); if (dir) ph.classList.add(dir);
    cur = ph; k = n; play();
    if (ph.dataset.locked && ph.querySelector('.otp') && !ph.querySelector('.otp span.on') ) setTimeout(function () { if (cur === ph) unlock(ph); }, 2200);
    try { parent.postMessage({ chStep: n, of: N }, '*'); } catch (e) {}
  }
  var tt;
  function toast(ph, msg) {
    var el = ph.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; ph.appendChild(el); }
    el.innerHTML = '<span>' + TICK + '</span>' + msg.replace(/[<&]/g, ''); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function end(ph) {
    var el = ph.querySelector('.endc'); if (!el) { el = document.createElement('div'); el.className = 'endc';
      el.innerHTML = '<div><b>End of this flow</b><small>You’ve seen all ' + N + ' screens.</small><span class="btn acc" data-go="first" role="button" tabindex="0">Play it again</span><span class="lnk" data-go="close" role="button" tabindex="0">Stay here</span></div>'; ph.appendChild(el); }
    el.classList.add('on');
  }
  var ht; function hint() { document.body.classList.remove('hint'); void document.body.offsetWidth; document.body.classList.add('hint'); clearTimeout(ht); ht = setTimeout(function () { document.body.classList.remove('hint'); }, 1000); }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.isContentEditable) return;
    var go = t.closest('[data-go]');
    if (go && cur.contains(go)) {
      var g = go.dataset.go;
      if (g === 'prev') show(k - 1, 'back');
      else if (g === 'first') { var e2 = cur.querySelector('.endc'); if (e2) e2.classList.remove('on'); show(1, 'back'); }
      else if (g === 'close') go.closest('.endc').classList.remove('on');
      else if (g === 'toast') toast(cur, go.textContent.trim());
      else if (g === 'hold') { if (!holding) toast(cur, 'Press and hold the button'); }
      else if (k === N) end(cur);
      else show(k + 1, 'fwd');
      return;
    }
    var nv = t.closest('.nav span'); if (nv) { $(nv.parentNode, 'span').forEach(function (o) { o.classList.toggle('on', o === nv); }); return; }
    var sw = t.closest('.sw'); if (sw) { sw.classList.toggle('on'); unlock(cur); return; }
    var chip = t.closest('.chip'); if (chip) { chip.classList.toggle('on'); unlock(cur); return; }
    var opt = t.closest('.opt'); if (opt) { $(opt.parentNode, '.opt').forEach(function (o) { o.classList.toggle('on', o === opt); }); unlock(cur); return; }
    var seg = t.closest('.seg span'); if (seg) { $(seg.parentNode, 'span').forEach(function (o) { o.classList.toggle('on', o === seg); }); return; }
    var tile = t.closest('.tile'); if (tile) { tile.classList.toggle('on'); unlock(cur); return; }
    if (t.closest('.otp, .field, .li, .card')) { if (cur.dataset.locked) { unlock(cur); return; } }
    var b = t.closest('.btn'); if (b) { b.classList.remove('prs'); void b.offsetWidth; b.classList.add('prs'); }
    hint();
  });
  var holding = false, hd;
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest('[data-go="hold"]'); if (!h || !cur.contains(h)) return;
    holding = false; h.classList.add('holding');
    hd = setTimeout(function () { holding = true; h.classList.remove('holding'); show(k + 1, 'fwd'); }, 2000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { document.addEventListener(ev, function () {
    clearTimeout(hd); $(document, '.holding').forEach(function (h) { h.classList.remove('holding'); });
    setTimeout(function () { holding = false; }, 0);
  }); });
  phs.forEach(function (ph) { $(ph, '.field b').forEach(function (f) { f.contentEditable = 'plaintext-only'; f.spellcheck = false; f.addEventListener('input', function () { unlock(ph); }); }); });
  document.addEventListener('keydown', function (e) {
    if (e.target.isContentEditable) return;
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.go) { e.preventDefault(); document.activeElement.click(); }
    if (e.key === 'ArrowRight') show(k + 1, 'fwd'); if (e.key === 'ArrowLeft' && k > 1) show(k - 1, 'back');
  });
  addEventListener('message', function (e) { var d = e.data || {}; if (d.chGo) show(d.chGo, d.chGo > k ? 'fwd' : d.chGo < k ? 'back' : null); if (d.chHint) hint(); });
  window.replay = function () { show(k); };
  setTimeout(hint, 1800);
  show(k);
  var seen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !seen) play(); seen = v; }, { threshold: .35 }).observe(document.body);
})();
